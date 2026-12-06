import { AlertTriangle, CircleCheck, Info, X } from 'lucide-react';

const ICONS = { info: Info, success: CircleCheck, warning: AlertTriangle, error: AlertTriangle };

export default function Toasts({ toasts, dismiss }) {
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => {
        const Icon = ICONS[t.kind] || Info;
        return (
          <div key={t.id} className={`toast toast-${t.kind}`}>
            <Icon size={17} />
            <span>{t.text}</span>
            <button className="toast-x" onClick={() => dismiss(t.id)} aria-label="Dismiss">
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
