import { useRef, useState, useEffect } from 'react';
import { NavLink } from 'react-router';
import { Sun, Moon, Zap } from 'lucide-react';
import { useTheme } from '@hooks/useTheme';
import Logo from '@components/Logo/Logo';
import styles from './Sidebar.module.scss';

const MIN_W = 56;
const MAX_W = 240;
const SNAP_MID = (MIN_W + MAX_W) / 2; // 148 — snap to collapsed if dragged below this
const MOBILE_BP = 768;

const THEME_META = {
  light: { icon: Sun,  label: 'Light', next: 'dark' },
  dark:  { icon: Moon, label: 'Dark',  next: 'ember' },
  ember: { icon: Zap,  label: 'Ember', next: 'light' },
};

export default function Sidebar({ menuItems = [], isShowTheme = true }) {
  const [width, setWidth]     = useState(MAX_W);
  const [isMobile, setIsMobile] = useState(false);
  const sidebarRef  = useRef(null);
  const dragging    = useRef(false);
  const startX      = useRef(0);
  const startW      = useRef(0);
  const { theme, setTheme } = useTheme();

  const collapsed = width <= MIN_W + 8;

  // ── ResizeObserver: auto-collapse on small viewports ─────────────
  useEffect(() => {
    const ro = new ResizeObserver(([entry]) => {
      setIsMobile(entry.contentRect.width < MOBILE_BP);
    });
    ro.observe(document.body);
    return () => ro.disconnect();
  }, []);

  // ── Drag-to-resize ────────────────────────────────────────────────
  const onDragStart = (e) => {
    e.preventDefault();
    dragging.current = true;
    startX.current   = e.clientX;
    startW.current   = width;
    // disable transition while dragging so it tracks the cursor
    if (sidebarRef.current) sidebarRef.current.dataset.dragging = 'true';
    document.body.style.cursor     = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  useEffect(() => {
    const onMove = (e) => {
      if (!dragging.current) return;
      const delta  = e.clientX - startX.current;
      const next   = Math.min(MAX_W, Math.max(MIN_W, startW.current + delta));
      setWidth(next);
    };

    const onUp = () => {
      if (!dragging.current) return;
      dragging.current = false;
      if (sidebarRef.current) delete sidebarRef.current.dataset.dragging;
      document.body.style.cursor     = '';
      document.body.style.userSelect = '';
      // snap to collapsed if dragged below midpoint
      setWidth(prev => (prev < SNAP_MID ? MIN_W : prev));
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup',   onUp);
    return () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup',   onUp);
    };
  }, []);

  // sidebar hidden on mobile — theme toggle moves to topbar
  if (isMobile) return null;

  const { icon: ThemeIcon, label, next } = THEME_META[theme];

  return (
    <aside
      ref={sidebarRef}
      className={styles.sidebar}
      style={{ width: `${width}px` }}
      data-collapsed={collapsed}
    >
      {/* Logo */}
      <div className={styles.logo}>
        <Logo showText={!collapsed} />
      </div>

      {/* Nav items */}
      <nav className={styles.nav}>
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `${styles.link}${isActive ? ` ${styles.active}` : ''}`
            }
            title={collapsed ? item.label : undefined}
          >
            <item.icon size={17} strokeWidth={1.8} />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Theme toggle — only when isShowTheme and not mobile */}
      {isShowTheme && (
        <div className={styles.foot}>
          <button
            className={styles.themebtn}
            onClick={() => setTheme(next)}
            title={label}
          >
            <ThemeIcon size={15} strokeWidth={1.8} />
            {!collapsed && <span>{label}</span>}
          </button>
        </div>
      )}

      {/* Drag handle */}
      <div className={styles.resizeHandle} onMouseDown={onDragStart} />
    </aside>
  );
}
