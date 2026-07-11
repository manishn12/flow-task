import { useState } from 'react';
import { useLocation, Link } from 'react-router';
import { Sun, Moon, Zap } from 'lucide-react';
import { useTheme } from '@hooks/useTheme';
import styles from './login.module.scss';

const THEME_META = {
  light: { icon: Moon, label: 'Switch to dark',  next: 'dark' },
  dark:  { icon: Zap,  label: 'Switch to ember', next: 'ember' },
  ember: { icon: Sun,  label: 'Switch to light', next: 'light' },
};

const AVATAR_IDS = [11, 32, 47, 68, 70];

const EyeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);

const EyeOffIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
);

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"/>
  </svg>
);

const LogoMark = () => (
  <svg viewBox="0 0 24 24" fill="none">
    <rect x="2" y="2" width="20" height="20" rx="5" fill="#fff"/>
    <path d="M6.5 12.5l3.2 3.2 7-7.4" stroke="#000" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export default function Login() {
  const { pathname } = useLocation();
  const isSignup = pathname === '/signup';
  const [showPassword, setShowPassword] = useState(false);
  const { theme, setTheme } = useTheme();
  const { icon: ThemeIcon, label, next } = THEME_META[theme];

  return (
    <div className={styles.stage}>

      <aside className={styles.brand}>
        <div className={styles.brandTop}>
          <div className={styles.logo}>
            <span className={styles.mark}><LogoMark /></span>
            FlowTask
          </div>
        </div>

        <div className={styles.brandMid}>
          <h2>Manage your team's work, your way.</h2>
          <p>Boards, permissions, and notifications in one fast workspace. Sign in to pick up where your team left off.</p>
        </div>

        <div className={styles.brandBot}>
          <div className={styles.avatars}>
            {AVATAR_IDS.map(id => (
              <img key={id} src={`https://i.pravatar.cc/32?img=${id}`} alt="" className={styles.avatar} />
            ))}
          </div>
          Trusted by 12,000+ teams
        </div>

        <svg className={styles.geo} viewBox="0 0 460 460">
          <circle cx="230" cy="230" r="60"/><circle cx="230" cy="230" r="110"/>
          <circle cx="230" cy="230" r="160"/><circle cx="230" cy="230" r="210"/>
          <rect x="120" y="120" width="220" height="220" rx="20" transform="rotate(15 230 230)"/>
        </svg>
      </aside>

      <main className={styles.auth}>
        <button
          className={styles.themeToggle}
          onClick={() => setTheme(next)}
          aria-label={label}
          title={label}
        >
          <ThemeIcon size={16} strokeWidth={1.8} />
        </button>

        <div className={styles.card}>

          <h1>{isSignup ? 'Create your account' : 'Welcome back'}</h1>
          <p className={styles.lead}>
            {isSignup ? 'Start managing your team in minutes.' : 'Sign in to your FlowTask workspace.'}
          </p>

          <button type="button" className={styles.oauth}>
            <GoogleIcon />
            Continue with Google
          </button>

          <div className={styles.divider}>or</div>

          {isSignup && (
            <div className={styles.field}>
              <label htmlFor="name">Full name</label>
              <input className={styles.input} id="name" type="text" placeholder="Ada Lovelace" autoComplete="name" />
            </div>
          )}

          <div className={styles.field}>
            <label htmlFor="email">Email</label>
            <input className={styles.input} id="email" type="email" placeholder="you@company.com" autoComplete="email" />
          </div>

          {isSignup && (
            <div className={styles.field}>
              <label htmlFor="role">Role</label>
              <select className={styles.select} id="role">
                <option>Join as Team Member</option>
                <option>Register as Manager</option>
              </select>
            </div>
          )}

          <div className={styles.field}>
            <div className={styles.labelRow}>
              <label htmlFor="password">Password</label>
              {!isSignup && <Link to="/forgot-password" className={styles.forgot}>Forgot password?</Link>}
            </div>
            <div className={styles.pwWrap}>
              <input
                className={styles.input}
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                autoComplete={isSignup ? 'new-password' : 'current-password'}
              />
              <button
                type="button"
                className={styles.pwToggle}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(p => !p)}
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
          </div>

          {isSignup && (
            <label className={styles.terms}>
              <input type="checkbox" />
              <span>
                I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
              </span>
            </label>
          )}

          <button type="submit" className={styles.submit}>
            {isSignup ? 'Create Account' : 'Sign In'}
          </button>

          <p className={styles.switchMode}>
            {isSignup ? (
              <>Already have an account? <Link to="/login">Sign In</Link></>
            ) : (
              <>Don't have an account? <Link to="/signup">Sign Up</Link></>
            )}
          </p>

        </div>
      </main>

    </div>
  );
}
