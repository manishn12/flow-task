import {useEffect} from 'react';
import { fetchUserProfile } from '../../apis/authService';

const Dashboard = () => {
  
  useEffect(() => {
    fetchUserProfile();
  }, []);

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', fontFamily: 'var(--font-sans)', color: 'var(--fg)' }}>
      I am dashboard page
    </div>
  );
}

export default Dashboard;
