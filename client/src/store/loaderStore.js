import { create } from 'zustand';

const useLoaderStore = create((set) => ({
  isLoading: false,
  message: '',
  show: (message = 'Loading...') => set({ isLoading: true, message }),
  hide: () => set({ isLoading: false, message: '' }),
}));

export default useLoaderStore;
