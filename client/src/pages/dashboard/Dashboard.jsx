import { useAuthStore } from '@/store/authStore';
import { Outlet } from 'react-router';
import { LayoutDashboard, Users, UserCheck, Settings, CircleCheck } from 'lucide-react';
import Sidebar from '@components/Sidebar/Sidebar';
import Topbar from '@components/Topbar/Topbar';
import styles from './dashboard.module.scss';

const ALL_NAV_ITEMS = [
  { label: 'Overview', icon: LayoutDashboard, path: '/',        roles: ['manager', 'member'] },
  { label: 'Todo',     icon: CircleCheck,     path: '/todos',        roles: ['manager', 'member'] },
  { label: 'My Teams', icon: Users,           path: '/teams',   roles: ['manager', 'member'] },
  { label: 'Members',  icon: UserCheck,       path: '/members', roles: ['manager'] },
  { label: 'Settings', icon: Settings,        path: '/settings',roles: ['manager', 'member'] },
];

const Dashboard = () => {
  const user      = useAuthStore((s) => s.user);
  const menuItems = ALL_NAV_ITEMS.filter((item) => item.roles.includes(user?.role));

  return (
    <div className={styles.layout}>
      <Sidebar menuItems={menuItems} isShowTheme={true} />
      <main className={styles.main}>
        <Topbar />
        <Outlet />
      </main>
    </div>
  );
};

export default Dashboard;
