import { ArrowRight, Bot, Layers, Mic, ShieldCheck } from 'lucide-react';
import { USERS } from '../config';
import Avatar from './Avatar';
import { Logo } from './Logo';

export default function UserPicker({ onPick }) {
  return (
    <div className="auth">
      <section className="auth-hero">
        <div className="auth-hero-inner">
          <Logo size={40} withText />
          <h1>
            Talk to your data,
            <br />
            <span className="grad-text">right in the browser.</span>
          </h1>
          <p className="auth-lead">
            Call the AI assistant and ask out loud, in English, Malayalam, Hindi or another Indian language. It answers
            with live figures from the rental app, in your language.
          </p>
          <ul className="auth-features">
            <li>
              <span className="feat-icon">
                <Mic size={18} />
              </span>
              <div>
                <strong>A real conversation</strong>
                <span>Just speak; it hears when you pause and remembers what you asked before.</span>
              </div>
            </li>
            <li>
              <span className="feat-icon">
                <Layers size={18} />
              </span>
              <div>
                <strong>Everyone gets their own line</strong>
                <span>Open another tab as someone else — each call is a separate session.</span>
              </div>
            </li>
            <li>
              <span className="feat-icon">
                <ShieldCheck size={18} />
              </span>
              <div>
                <strong>Answers from your systems</strong>
                <span>Every number comes from the app’s own reports.</span>
              </div>
            </li>
          </ul>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-mobile-logo">
            <Logo size={36} withText />
          </div>
          <h2>Who’s calling?</h2>
          <p className="muted">Demo users — no password. Pick a different one in each tab to try several calls at once.</p>

          <ul className="user-pick">
            {USERS.map((u) => (
              <li key={u.id}>
                <button type="button" className="user-pick-row" onClick={() => onPick(u)}>
                  <Avatar user={u} size={42} />
                  <span className="user-pick-info">
                    <strong>{u.name}</strong>
                    <span className="muted">{u.note}</span>
                  </span>
                  <ArrowRight size={18} className="user-pick-go" />
                </button>
              </li>
            ))}
          </ul>
          <p className="muted user-pick-foot">
            <Bot size={14} /> You’ll talk to the assistant through ai-chatbot over WebRTC.
          </p>
        </div>
      </section>
    </div>
  );
}
