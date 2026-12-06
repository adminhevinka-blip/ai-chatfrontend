export function Logo({ size = 32, withText = false }) {
  return (
    <span className="logo">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7c6cff" />
            <stop offset="1" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="9" fill="url(#logo-g)" />
        <path
          d="M12.2 9.5c.4-.4 1-.4 1.4 0l1.6 1.9c.3.4.3 1-.1 1.3l-1 .9a8 8 0 0 0 4.3 4.3l.9-1c.3-.4.9-.4 1.3-.1l1.9 1.6c.4.4.4 1 0 1.4l-1 1.1c-.8.8-2 1-3 .6a13 13 0 0 1-7.3-7.3c-.4-1-.2-2.2.6-3z"
          fill="#fff"
        />
      </svg>
      {withText && <span className="logo-text">AI Call</span>}
    </span>
  );
}
