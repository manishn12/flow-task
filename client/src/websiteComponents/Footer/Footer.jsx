import Logo from '@components/Logo/Logo';
import styles from './Footer.module.scss';

const Footer = () => (
  <footer className={styles.footer}>
    <div className={styles.inner}>
      <Logo width={18} height={18} />

      <nav className={styles.links} aria-label="Footer navigation">
        <a href="#">Product</a>
        <a href="#">Pricing</a>
        <a href="#">Docs</a>
        <a href="#">Privacy</a>
      </nav>

      <span className={styles.copy}>© 2026 FlowTask, Inc.</span>
    </div>
  </footer>
);

export default Footer;
