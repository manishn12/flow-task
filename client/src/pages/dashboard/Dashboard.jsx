import { useAuthStore } from "@/store/authStore";
import { handleLogout } from "@/apis/authService";
import { toast } from "sonner";

const Dashboard = () => {
  const user = useAuthStore((s) => s.user);
  const fullName = `${user?.firstName || ''} ${user?.lastName || ''}`.trim();
  const handleLogoutClick = async () => {
    try {
      await handleLogout();
      useAuthStore.getState().clearUser();
      toast.success('Logged out successfully');
    } catch (err) {
      console.error(err);
    }
  }; 
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', fontFamily: 'var(--font-sans)', color: 'var(--fg)' }}>
      I am dashboard page, {fullName ? `Welcome, ${fullName}!` : 'User not found.'}
      <button onClick={handleLogoutClick}>Logout</button>
    </div>
  );
}

export default Dashboard;
