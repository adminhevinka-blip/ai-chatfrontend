import { useEffect, useRef } from 'react';
import { Mic, MicOff, Phone, PhoneOff, Square } from 'lucide-react';
import AIAvatar from './AIAvatar';
import { formatDuration } from '../lib/format';
import { useNow } from '../hooks/useNow';

const STATUS = { connecting: 'Connecting…', reconnecting: 'Reconnecting…' };

const PHASE = {
  listening: 'Listening — go ahead and ask',
  hearing: 'Hearing you…',
  thinking: 'Thinking…',
  speaking: 'Speaking — talk to interrupt',
};

export default function CallStage({ call, manager }) {
  const audioRef = useRef(null);
  const now = useNow(call.state === 'active');

  // The assistant's voice.
  useEffect(() => {
    const a = audioRef.current;
    if (a && a.srcObject !== call.remoteStream) {
      a.srcObject = call.remoteStream;
      a.play?.().catch(() => {});
    }
  }, [call.remoteStream]);

  const status = call.state === 'active' && call.connectedAt ? formatDuration((now - call.connectedAt) / 1000) : STATUS[call.state];
  const phase = call.state === 'active' ? call.phase : null;
  const busy = phase === 'thinking' || phase === 'speaking';
  const sub = call.state === 'connecting' ? 'Calling…' : PHASE[phase] || 'Connected';

  return (
    <div className="stage">
      <div className="grid grid-1">
        <article className={`tile ai-tile ${phase ? `phase-${phase}` : ''}`}>
          <audio ref={audioRef} autoPlay hidden />
          <div className="tile-center">
            <AIAvatar size={116} ring={call.state === 'connecting' || phase === 'speaking'} />
            <div className="tile-name">{call.assistant.name}</div>
            <div className="tile-sub">{sub}</div>
            <Bars active={phase === 'speaking' || phase === 'hearing'} kind={phase} />
          </div>

          <div className="tile-top">
            <span className="chip">
              <Phone size={13} />
              {call.sessionId ? `Session ${call.sessionId.slice(0, 8)}` : 'Voice call'}
              {call.micMuted && <MicOff size={13} className="chip-muted" aria-label="You are muted" />}
            </span>
            <span className={`pill pill-${call.state}`}>
              {call.state === 'active' && <span className="rec-dot" />}
              {status}
            </span>
          </div>
        </article>
      </div>

      <div className="controls" role="toolbar" aria-label="Call controls">
        <button
          className={`ctrl ${call.micMuted || !call.hasMic ? 'ctrl-off' : ''}`}
          onClick={() => manager.toggleMic()}
          disabled={!call.hasMic}
          title={!call.hasMic ? 'No microphone' : call.micMuted ? 'Unmute' : 'Mute'}
          aria-label={call.micMuted ? 'Unmute' : 'Mute'}
          aria-pressed={call.micMuted}
        >
          {call.micMuted || !call.hasMic ? <MicOff size={20} /> : <Mic size={20} />}
        </button>
        <button
          className="ctrl"
          onClick={() => manager.interrupt()}
          disabled={!busy}
          title="Stop the answer"
          aria-label="Stop the answer"
        >
          <Square size={18} />
        </button>
        <span className="ctrl-sep" />
        <button className="ctrl ctrl-end" onClick={() => manager.hangup()} title="End call" aria-label="End call">
          <PhoneOff size={20} />
        </button>
      </div>
    </div>
  );
}

// A small equaliser: moves while the assistant speaks or hears you.
function Bars({ active, kind }) {
  return (
    <span className={`bars ${active ? 'on' : ''} bars-${kind || 'idle'}`} aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} style={{ animationDelay: `${i * 0.12}s` }} />
      ))}
    </span>
  );
}
