import { API_PREFIX, ICE_SERVERS } from '../config';
import { playHangup } from './sounds';

// One AICall per tab: the signed-in (hard-coded) user's call to an ai-chatbot assistant.
//
//   1. getUserMedia for the microphone (echo cancellation on, so the assistant doesn't hear itself)
//   2. RTCPeerConnection with the mic track and a "chat" data channel
//   3. POST {prefix}/{app}/rtc/offer (or rtc/rag/offer for a RAG assistant) with the offer
//      (all ICE candidates in it) and who is calling
//   4. setRemoteDescription(answer); voice now flows both ways, events arrive on the channel
//
// Each call is a separate session on ai-chatbot with its own conversation, so several tabs
// (different users) can talk to the assistant at the same time.
//
// Call states: connecting -> active <-> reconnecting. phase is what the assistant is doing:
// listening, hearing (you are speaking), thinking, speaking.

let seq = 0;

function mediaError(err) {
  switch (err?.name) {
    case 'NotAllowedError':
      return 'Microphone permission was blocked — you can still type. Allow access in the address bar.';
    case 'NotFoundError':
      return 'No microphone found — you can still type your questions.';
    case 'NotReadableError':
      return 'Your microphone is busy in another app — you can still type.';
    default:
      return 'Couldn’t access the microphone — you can still type your questions.';
  }
}

// The offer must carry our ICE candidates: ai-chatbot answers once, with no trickling.
function waitForCandidates(pc, ms = 2500) {
  if (pc.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => pc.iceGatheringState === 'complete' && resolve();
    pc.addEventListener('icegatheringstatechange', done);
    setTimeout(resolve, ms); // go with what we have
  });
}

export class AICall {
  constructor({ user, notify }) {
    this.user = user;
    this.notify = notify || (() => {});
    this.call = null;
    this.last = null; // the conversation of the call that just ended
    this.listeners = new Set();
    this.snapshot = this.buildSnapshot();
  }

  // ---- store interface for useSyncExternalStore ----

  subscribe = (fn) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  getSnapshot = () => this.snapshot;

  changed() {
    this.snapshot = this.buildSnapshot();
    this.listeners.forEach((fn) => fn());
  }

  buildSnapshot() {
    const c = this.call;
    return {
      call: c && {
        assistant: c.assistant,
        state: c.state,
        phase: c.phase,
        sessionId: c.sessionId,
        messages: [...c.messages],
        micMuted: c.micMuted,
        hasMic: !!c.stream,
        remoteStream: c.remoteStream,
        connectedAt: c.connectedAt,
        channelOpen: c.channelOpen,
      },
      last: this.last,
    };
  }

  // ---- actions ----

  async start(assistant) {
    if (this.call) return;
    const call = {
      assistant,
      state: 'connecting',
      phase: null,
      sessionId: null,
      messages: [],
      micMuted: false,
      stream: null,
      remoteStream: null,
      pc: null,
      dc: null,
      channelOpen: false,
      connectedAt: null,
    };
    this.call = call;
    this.changed();

    try {
      try {
        call.stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        });
      } catch (err) {
        this.notify('warning', navigator.mediaDevices ? mediaError(err) : 'The microphone needs HTTPS or localhost.');
      }
      if (this.call !== call) return this.release(call); // hung up while asking for the mic

      const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
      call.pc = pc;
      call.remoteStream = new MediaStream();
      pc.ontrack = (e) => {
        call.remoteStream = new MediaStream([...call.remoteStream.getTracks(), e.track]);
        this.changed();
      };
      pc.onconnectionstatechange = () => this.onConnectionState(call);

      if (call.stream) call.stream.getAudioTracks().forEach((t) => pc.addTrack(t, call.stream));
      else pc.addTransceiver('audio', { direction: 'recvonly' }); // still hear the assistant

      const dc = pc.createDataChannel('chat');
      call.dc = dc;
      dc.onopen = () => {
        call.channelOpen = true;
        this.changed();
      };
      dc.onmessage = (e) => {
        try {
          this.onEvent(call, JSON.parse(e.data));
        } catch {
          /* not JSON */
        }
      };

      await pc.setLocalDescription(await pc.createOffer());
      await waitForCandidates(pc);
      if (this.call !== call) return this.release(call);

      const route = assistant.mode === 'rag' ? 'rtc/rag/offer' : 'rtc/offer';
      const res = await fetch(`${API_PREFIX}/${assistant.app || assistant.id}/${route}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'offer',
          sdp: pc.localDescription.sdp,
          user: { id: this.user.id, name: this.user.name },
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
      call.sessionId = body.session_id;
      if (this.call !== call) return this.release(call);
      await pc.setRemoteDescription({ type: 'answer', sdp: body.sdp });
      this.changed();
    } catch (err) {
      if (this.call !== call) return;
      this.notify('error', `Couldn’t reach ${assistant.name}: ${err.message}`);
      this.hangup();
    }
  }

  hangup() {
    const call = this.call;
    if (!call) return;
    this.call = null;
    if (call.connectedAt || call.messages.length) {
      this.last = {
        assistant: call.assistant,
        messages: call.messages,
        seconds: call.connectedAt ? Math.round((Date.now() - call.connectedAt) / 1000) : 0,
      };
    }
    if (call.connectedAt) playHangup();
    this.release(call);
    this.changed();
  }

  toggleMic() {
    const call = this.call;
    if (!call?.stream) return;
    call.micMuted = !call.micMuted;
    call.stream.getAudioTracks().forEach((t) => (t.enabled = !call.micMuted));
    this.changed();
  }

  // Stop the answer being prepared or spoken.
  interrupt() {
    this.send({ type: 'interrupt' });
  }

  // Ask in writing. speak: also say the answer out loud.
  sendText(text, speak) {
    if (!text.trim()) return false;
    return this.send({ type: 'text', text, speak });
  }

  dispose() {
    if (this.call) this.release(this.call);
    this.call = null;
    this.listeners.clear();
  }

  // ---- internals ----

  send(msg) {
    const dc = this.call?.dc;
    if (dc?.readyState !== 'open') return false;
    dc.send(JSON.stringify(msg));
    return true;
  }

  onConnectionState(call) {
    if (this.call !== call) return;
    switch (call.pc.connectionState) {
      case 'connected':
        call.state = 'active';
        call.connectedAt ??= Date.now();
        break;
      case 'disconnected':
        call.state = 'reconnecting';
        break;
      case 'failed':
        this.notify('error', `The call to ${call.assistant.name} dropped — the connection failed.`);
        this.hangup();
        return;
      default:
        return;
    }
    this.changed();
  }

  // Events from ai-chatbot, see its README (WebRTC, data channel messages).
  onEvent(call, e) {
    if (this.call !== call) return;
    const add = (m) => call.messages.push({ id: ++seq, at: Date.now(), ...m });
    switch (e.type) {
      case 'ready':
        call.sessionId = e.session_id;
        break;
      case 'state':
        call.phase = e.state;
        break;
      case 'greeting':
        add({ from: 'ai', text: e.text, greeting: true });
        break;
      case 'transcript':
        add({ from: 'you', text: e.text, lang: e.language_code });
        break;
      case 'filler':
        // Said while the answer is being looked up ("One moment, let me check that.").
        add({ from: 'ai', text: e.text, filler: true });
        break;
      case 'answer':
        add({
          from: 'ai',
          text: e.answer || e.answer_english || 'Sorry, I couldn’t answer that. Please try again.',
          lang: e.reply_language_code,
          english: e.answer_english !== e.answer ? e.answer_english : '',
          tools: (e.tools_used || []).map((t) => t.name),
          error: e.error,
        });
        break;
      case 'interrupted': {
        // You spoke up or asked something new: the reply was cut short, or the question
        // you were on was dropped (or joined to what you said next).
        // Fillers said while it was looking the answer up don't count.
        let i = call.messages.length - 1;
        while (i >= 0 && call.messages[i].filler) i--;
        const last = call.messages[i];
        if (last?.from === 'ai' && call.phase === 'speaking') call.messages[i] = { ...last, cut: true };
        else if (last?.from === 'you') call.messages[i] = { ...last, dropped: true };
        break;
      }
      case 'error':
        add({ from: 'system', text: e.error });
        break;
      default:
        return;
    }
    this.changed();
  }

  // Close the connection and tell ai-chatbot the session is over (it would notice anyway).
  release(call) {
    call.stream?.getTracks().forEach((t) => t.stop()); // the mic goes off at once
    const pc = call.pc;
    call.pc = null;
    if (!call.sessionId) {
      pc?.close();
      return;
    }
    // Close the connection after the DELETE lands: closing first makes ai-chatbot end the
    // session itself, and the DELETE then finds nothing (404).
    fetch(`${API_PREFIX}/rtc/sessions/${call.sessionId}`, { method: 'DELETE', keepalive: true })
      .catch(() => {})
      .finally(() => pc?.close());
  }
}
