import { Building2 } from 'lucide-react';
import { gradientFor, initials } from '../lib/format';

export default function Avatar({ user, size = 40, status, ring = false }) {
  const style = { width: size, height: size, background: gradientFor(user.id), fontSize: Math.round(size * 0.38) };
  return (
    <span className={`avatar ${ring ? 'avatar-ring' : ''}`} style={style}>
      {initials(user.name)}
      {user.role === 'company' && size >= 32 && (
        <span className="avatar-badge" title="Company">
          <Building2 size={Math.max(10, Math.round(size * 0.24))} strokeWidth={2.4} />
        </span>
      )}
      {status && <span className={`status-dot status-${status}`} />}
    </span>
  );
}
