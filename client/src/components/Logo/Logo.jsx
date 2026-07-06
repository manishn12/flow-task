const Logo = ({ width = 22, height = 22 }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-sans)', fontWeight: 'var(--fw-semibold)', fontSize: 15, letterSpacing: 'var(--tracking-snug)', color: 'var(--fg)' }}>
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-label="FlowTask logo mark">
      <rect x="2" y="2" width="20" height="20" rx="5" fill="currentColor" />
      <path
        d="M6.5 12.5l3.2 3.2 7-7.4"
        stroke="var(--bg)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    FlowTask
  </div>
);

export default Logo;
