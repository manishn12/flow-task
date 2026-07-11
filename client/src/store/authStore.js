import { create } from 'zustand';
import api, { apiVersionV1 } from '@utils/axiosInstance';

export const useAuthStore = create((set) => ({
  user: null,
  status: 'idle', // 'idle' | 'loading' | 'authenticated' | 'unauthenticated'
  setUser: (user) => set({ user, status: 'authenticated' }),
  clearUser: () => set({ user: null, status: 'unauthenticated' }),
  initAuth: async () => {
    set({ status: 'loading' });
    try {
      const res = await api.get(`${apiVersionV1}/auth/me`, { _skipRedirect: true });
      set({ user: res.data.data.user, status: 'authenticated' });
    } catch {
      set({ user: null, status: 'unauthenticated' });
    }
  },
}))