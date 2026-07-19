import styles from './Logo.module.scss';

const Logo = ({ width = 22, height = 22, showText = true }) => (
  <div className={styles.logo}>
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" aria-label="FlowTask logo mark">
      <rect x="2" y="2" width="20" height="20" rx="5" fill="var(--accent)" />
      <path
        d="M6.5 12.5l3.2 3.2 7-7.4"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    {showText && <span className={styles.text}>FlowTask</span>}
  </div>
);

export default Logo;
