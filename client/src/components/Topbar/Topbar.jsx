import { useState, useRef, useEffect } from 'react';
import { useLocation, Link } from 'react-router';
import { Bell, User, Settings, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@store/authStore';
import { handleLogout } from '@apis/authService';
import styles from './Topbar.module.scss';

const ROUTE_CRUMBS = {
  '/':         'Overview',
  '/teams':    'My Teams',
  '/members':  'Members',
  '/settings': 'Settings',
};

// same string always → same color
const PALETTE = [
  '#7C3AED', '#4338CA', '#0E7490', '#B45309',
  '#15803D', '#B91C1C', '#0284C7', '#9D174D',
];

const getAvatarColor = (str = '') => {
  const hash = str.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return PALETTE[hash % PALETTE.length];
};

const getInitials = (firstName = '', lastName = '') =>
  `${firstName[0] ?? ''}${lastName[0] ?? ''}`.toUpperCase() || '?';

export default function Topbar() {
  const { pathname } = useLocation();
  const user         = useAuthStore((s) => s.user);
  const [open, setOpen] = useState(false);
  const dropdownRef     = useRef(null);

  const crumb    = ROUTE_CRUMBS[pathname] ?? 'Dashboard';
  const initials = getInitials(user?.firstName, user?.lastName);
  const avatarBg = getAvatarColor(`${user?.firstName}${user?.lastName}`);

  // close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const onLogout = async () => {
    try {
      setOpen(false);
      await handleLogout();
      useAuthStore.getState().clearUser();
      toast.success('Logged out successfully');
    } catch {
      toast.error('Logout failed');
    }
  };

  return (
    <header className={styles.topbar}>

      {/* Breadcrumb */}
      <nav className={styles.breadcrumb} aria-label="breadcrumb">
        <span className={styles.crumbRoot}>Dashboard</span>
        <span className={styles.sep}>/</span>
        <span className={styles.crumbPage}>{crumb}</span>
      </nav>

      {/* Right actions */}
      <div className={styles.actions}>

        {/* Notifications */}
        <button className={styles.iconBtn} aria-label="Notifications">
          <Bell size={16} strokeWidth={1.8} />
          <span className={styles.dot} />
        </button>

        {/* Profile */}
        <div className={styles.profileWrap} ref={dropdownRef}>
          <button
            className={styles.avatar}
            style={{ background: avatarBg }}
            onClick={() => setOpen((v) => !v)}
            aria-label="Profile menu"
            aria-expanded={open}
          >
            {initials}
          </button>

          {open && (
            <div className={styles.dropdown}>

              <div className={styles.dropHeader}>
                <span className={styles.dropName}>
                  {user?.firstName} {user?.lastName}
                </span>
                <span className={styles.dropEmail}>{user?.email}</span>
              </div>

              <div className={styles.divider} />

              <Link to="/settings" className={styles.dropItem} onClick={() => setOpen(false)}>
                <User size={14} strokeWidth={1.8} />
                Profile
              </Link>
              <Link to="/settings" className={styles.dropItem} onClick={() => setOpen(false)}>
                <Settings size={14} strokeWidth={1.8} />
                Settings
              </Link>

              <div className={styles.divider} />

              <button className={`${styles.dropItem} ${styles.dropItemDanger}`} onClick={onLogout}>
                <LogOut size={14} strokeWidth={1.8} />
                Log out
              </button>

            </div>
          )}
        </div>

      </div>
    </header>
  );
}
