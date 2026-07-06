import { Sun, Moon, Zap } from 'lucide-react';
import { useTheme } from '@hooks/useTheme';
import Logo from '@components/Logo/Logo';
import { APP_ROUTES } from '@utils/env';
import styles from './Header.module.scss';

const THEME_META = {
  light:     { icon: Moon,  label: 'Switch to dark',      next: 'dark' },
  dark:      { icon: Zap,   label: 'Switch to cyberpunk', next: 'cyberpunk' },
  cyberpunk: { icon: Sun,   label: 'Switch to light',     next: 'light' },
};

const Header = () => {
  const { theme, setTheme } = useTheme();
  const { icon: ThemeIcon, label, next } = THEME_META[theme];

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <a href="/" className={styles.logo}>
          <Logo width={22} height={22} />
        </a>

        <nav className={styles.navLinks} aria-label="Main navigation">
          <a href="#">Product</a>
          <a href="#features">Features</a>
          <a href="#pricing">Pricing</a>
          <a href="#">Docs</a>
        </nav>

        <div className={styles.actions}>
          <button
            className={styles.themeToggle}
            onClick={() => setTheme(next)}
            aria-label={label}
            title={label}
          >
            <ThemeIcon size={16} strokeWidth={1.8} />
          </button>
          <a href={APP_ROUTES.login}  className={styles.btnGhost}>Sign In</a>
          <a href={APP_ROUTES.signup} className={styles.btnPrimary}>Get Started</a>
        </div>
      </div>
    </header>
  );
};

export default Header;
