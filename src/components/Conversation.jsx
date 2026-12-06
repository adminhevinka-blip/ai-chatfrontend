import { useEffect, useRef, useState } from 'react';
import { Bot, Send, User, Volume2, Wrench } from 'lucide-react';

const LANGS = {
  'en-IN': 'English',
  'hi-IN': 'Hindi',
  'ml-IN': 'Malayalam',
  'ta-IN': 'Tamil',
  'te-IN': 'Telugu',
  'kn-IN': 'Kannada',
  'bn-IN': 'Bengali',
  'gu-IN': 'Gujarati',
  'mr-IN': 'Marathi',
  'od-IN': 'Odia',
  'pa-IN': 'Punjabi',
};

// The call as a chat: what you said (as transcribed) and what the assistant answered.
// With live, a box to type questions during the call.
export default function Conversation({ messages, live = false, canSend = false, manager, hasMic = true, title = 'Conversation' }) {
  const [text, setText] = useState('');
  const [speak, setSpeak] = useState(true);
  const listRef = useRef(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  const submit = (e) => {
    e.preventDefault();
    if (manager?.sendText(text, speak)) setText('');
  };

  return (
    <section className={`card convo ${live ? 'convo-live' : ''}`}>
      <div className="card-head">
        <h3>{title}</h3>
        <span className="muted">{messages.length ? `${messages.length} messages` : ''}</span>
      </div>

      <div className="convo-list" ref={listRef}>
        {messages.length === 0 && (
          <p className="convo-empty muted">
            {live ? (hasMic ? 'Say hello, or type a question below.' : 'Type a question below.') : 'Nothing was said.'}
          </p>
        )}
        {messages.map((m) => (
          <div key={m.id} className={`msg msg-${m.from} ${m.filler ? 'msg-filler' : ''}`}>
            {m.from !== 'system' && (
              <span className="msg-icon">{m.from === 'ai' ? <Bot size={14} /> : <User size={14} />}</span>
            )}
            <div className="msg-body">
              <div className="bubble">{m.text}</div>
              <div className="msg-meta">
                {LANGS[m.lang] && <span>{LANGS[m.lang]}</span>}
                {m.tools?.length > 0 && (
                  <span title="Data the assistant looked up">
                    <Wrench size={11} /> {m.tools.join(', ')}
                  </span>
                )}
                {m.english && <span title={m.english}>English: {m.english}</span>}
                {m.cut && <span title="You spoke up, so the assistant stopped">Interrupted</span>}
                {m.dropped && <span title="You went on talking before it was answered">Not answered</span>}
                {m.error && (
                  <span className="msg-error" title={m.error}>
                    Something went wrong on the server
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {live && (
        <form className="composer" onSubmit={submit}>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={canSend ? 'Type a question…' : 'Connecting…'}
            disabled={!canSend}
            maxLength={2000}
          />
          <label className="speak-toggle" title="Also say the answer out loud">
            <input type="checkbox" checked={speak} onChange={(e) => setSpeak(e.target.checked)} />
            <Volume2 size={15} />
          </label>
          <button className="btn btn-primary btn-icon" disabled={!canSend || !text.trim()} aria-label="Send">
            <Send size={16} />
          </button>
        </form>
      )}
    </section>
  );
}
