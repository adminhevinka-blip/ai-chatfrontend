import { Bot } from 'lucide-react';

// The assistant's avatar: the brand gradient with a bot, ringing while it talks or listens.
export default function AIAvatar({ size = 40, ring = false }) {
  return (
    <span
      className={`avatar ai-avatar ${ring ? 'avatar-ring' : ''}`}
      style={{ width: size, height: size, background: 'var(--grad)' }}
    >
      <Bot size={Math.round(size * 0.5)} strokeWidth={2} />
    </span>
  );
}
