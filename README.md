# AI Call

A browser app for calling the ai-chatbot assistant by voice. It looks like WebCall (`../web`),
and reuses its styles and components, but it needs no WebCall server and no sign-in. You pick
one of the hard-coded users and call an assistant. The browser connects straight to
ai-chatbot over WebRTC.

Every tab is its own call. Open a second tab, pick another user, and call at the same
time: ai-chatbot keeps a separate session and conversation for each one.

## Run

```bash
# 1. ai-chatbot (in ../ai-chatbot), with its .env filled in
go run ./cmd/server                 # listens on :5090, prefix /irrl/ai

# 2. this app
npm install                         # node_modules was copied from ../web, so this is optional
npm run dev                         # http://localhost:5174
```

Vite forwards `/irrl/ai/*` to ai-chatbot (`AI_URL`, default `http://127.0.0.1:5090`), so the
browser only talks to its own origin. If ai-chatbot uses another prefix, set
`VITE_API_PREFIX` to match its `API_PREFIX`. The microphone works on `localhost` or HTTPS.

## How a call works

1. The browser asks for the microphone, with echo cancellation on, so the assistant doesn't
   hear itself.
2. It creates an `RTCPeerConnection` with the mic track and a `chat` data channel, waits for
   its ICE candidates, and sends
   `POST {prefix}/{app}/rtc/offer {type, sdp, user: {id, name}}`. An assistant with
   `mode: 'rag'` in `src/config.js` (BambooLoops Docs) posts to `{app}/rtc/rag/offer`
   instead: it answers straight from the app's RAG service, like `transcriberag`, without
   Claude and without the call's history.
3. ai-chatbot answers with `{session_id, sdp}`. Voice flows both ways (PCMU), and events
   arrive on the data channel:
   - `ready`, `state` (`listening`, `hearing`, `thinking`, `speaking`)
   - `greeting`, `transcript`, `answer`, `error`
4. The assistant greets you (ai-chatbot's `WEBRTC_GREETING`). You then ask out loud, and it
   answers when you pause. It remembers the earlier questions in the call, so follow-ups
   like "and last month?" work.
   You never have to wait for it. Start talking (or send a typed question) while it is
   thinking or speaking, and it stops and takes the new question. An answer cut short is
   marked *Interrupted*. If you only paused mid-question and went on, it hears the whole
   question, and the first half is marked *Not answered*.
   While it looks an answer up, it doesn't go quiet: it says "One moment, let me check
   that." (in your language), and more if it takes longer. These show in grey in the
   conversation (ai-chatbot's `WEBRTC_FILLER_MS`).
5. You can type a question as well. The speaker toggle next to the box decides whether
   typed answers are also spoken. The stop button interrupts an answer.
6. Hanging up, closing the tab or switching user ends the call:
   `DELETE {prefix}/rtc/sessions/{id}`.

## Files

| File | Role |
|---|---|
| `src/config.js` | the hard-coded users and assistants (one per ai-chatbot app), the API prefix, STUN |
| `src/lib/aiCall.js` | all the WebRTC logic: one call per tab, state, conversation, mute, interrupt |
| `src/hooks/useAICall.js` | wires the call into React, plus toasts |
| `src/components/UserPicker.jsx` | "Who's calling?" (replaces WebCall's sign-in page) |
| `src/components/Dashboard.jsx` | sidebar with the assistants, the home screen, the call screen |
| `src/components/CallStage.jsx` | the call tile: status, timer, what the assistant is doing, controls |
| `src/components/Conversation.jsx` | the transcript as a chat, and the box for typed questions |
| `src/ai.css` | styles added on top of WebCall's `styles.css` |

To add a user or an assistant, edit `src/config.js`. An assistant's `id` must be an app in
ai-chatbot's `config/apps.json` that has a `task` section.
