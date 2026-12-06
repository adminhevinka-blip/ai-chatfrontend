import { useEffect } from 'react';
import { LogOut, Phone, PhoneCall, Sparkles } from 'lucide-react';
import { ASSISTANTS } from '../config';
import { useAICall } from '../hooks/useAICall';
import { firstName, formatDuration } from '../lib/format';
import { startRingback, stopRingback } from '../lib/sounds';
import AIAvatar from './AIAvatar';
import Avatar from './Avatar';
import CallStage from './CallStage';
import Conversation from './Conversation';
import { Logo } from './Logo';
import Toasts from './Toasts';

export default function Dashboard({ me, onSwitchUser }) {
  const { manager, snapshot, toasts, dismissToast } = useAICall(me);
  const { call, last } = snapshot;
  const connecting = call?.state === 'connecting';

  useEffect(() => (connecting ? startRingback() : stopRingback()), [connecting]);
  useEffect(() => stopRingback, []);
  useEffect(() => {
    document.title = call ? `${call.assistant.name} · ${firstName(me.name)} · AI Call` : `${firstName(me.name)} · AI Call`;
  }, [call, me.name]);

  const start = (assistant) => manager.start(assistant);

  return (
    <div className={`app ${call ? 'has-calls' : ''}`}>
      <aside className="sidebar">
        <div className="side-head">
          <Logo size={30} withText />
          <span className={`conn ${call ? 'conn-ok' : 'conn-warn conn-idle'}`}>
            <span className="conn-dot" />
            {call ? (call.state === 'active' ? 'In call' : 'Connecting') : 'Ready'}
          </span>
        </div>

        <div className="side-label">
          <span>Assistants</span>
          <span className="side-count">{ASSISTANTS.length} available</span>
        </div>
        <ul className="contacts">
          {ASSISTANTS.map((a) => {
            const busy = !!call;
            const here = call?.assistant.id === a.id;
            return (
              <li key={a.id} className="contact">
                <AIAvatar size={40} />
                <div className="contact-info">
                  <div className="contact-name">
                    <span className="truncate">{a.name}</span>
                    {a.central && <span className="tag tag-central">Central</span>}
                    {here && <span className="tag">With you</span>}
                  </div>
                  <div className="contact-sub">
                    {a.central ? 'AI · books call backs' : `AI · app “${a.app || a.id}”${a.mode === 'rag' ? ' · RAG' : ''}`}
                  </div>
                </div>
                <div className="contact-actions">
                  <button
                    className="icon-btn icon-accent"
                    disabled={busy}
                    title={busy ? 'You’re already on a call' : `Call ${a.name}`}
                    aria-label={`Call ${a.name}`}
                    onClick={() => start(a)}
                  >
                    <Phone size={16} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="me-card">
          <Avatar user={me} size={38} status="online" />
          <div className="me-info">
            <div className="me-name">{me.name}</div>
            <div className="me-sub">
              <span className="role-tag role-client">Demo user</span>
              <span className="truncate">{me.email}</span>
            </div>
          </div>
          <button
            className="icon-btn"
            onClick={() => {
              manager.hangup();
              onSwitchUser();
            }}
            title="Switch user"
            aria-label="Switch user"
          >
            <LogOut size={17} />
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="main-head">
          <div>
            <h1>{call ? 'In call' : 'Home'}</h1>
            <p className="muted">
              {call
                ? call.state === 'active'
                  ? `Talking to ${call.assistant.name}. Just speak — it answers when you pause.`
                  : `Connecting to ${call.assistant.name}…`
                : 'Pick an assistant and start a call.'}
            </p>
          </div>
        </header>

        {call ? (
          <div className="call-layout">
            <CallStage call={call} manager={manager} />
            <Conversation messages={call.messages} live canSend={call.channelOpen} manager={manager} hasMic={call.hasMic} />
          </div>
        ) : (
          <div className="home">
            <section className="card welcome">
              <div className="welcome-icon">
                <PhoneCall size={26} />
              </div>
              <div>
                <h2>
                  {greeting()}, {firstName(me.name)}
                </h2>
                <p className="muted">
                  Call an assistant and ask your question out loud, in any Indian language. You can also type during
                  the call. Each call is its own session on the server, so open another tab as a different user to see
                  several conversations at once.
                </p>
              </div>
            </section>

            <div className="assistant-cards">
              {ASSISTANTS.map((a) => (
                <section key={a.id} className={`card assistant-card ${a.central ? 'assistant-central' : ''}`}>
                  <div className="assistant-head">
                    <AIAvatar size={46} />
                    <div>
                      <h3>
                        {a.name} {a.central && <span className="tag tag-central">Central</span>}
                      </h3>
                      <p className="muted">{a.description}</p>
                      {a.note && <p className="assistant-note">{a.note}</p>}
                    </div>
                  </div>
                  <div className="examples">
                    <span className="muted">
                      <Sparkles size={13} /> Try asking
                    </span>
                    {a.examples.map((q) => (
                      <span key={q} className="example">
                        “{q}”
                      </span>
                    ))}
                  </div>
                  <button className="btn btn-primary" onClick={() => start(a)}>
                    <Phone size={16} /> Call {a.name}
                  </button>
                </section>
              ))}
            </div>

            {last && (
              <Conversation
                messages={last.messages}
                title={`Last call · ${last.assistant.name}${last.seconds ? ` · ${formatDuration(last.seconds)}` : ''}`}
              />
            )}
          </div>
        )}
      </main>

      <Toasts toasts={toasts} dismiss={dismissToast} />
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}
