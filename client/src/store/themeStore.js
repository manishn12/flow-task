import { create } from 'zustand';
import { THEMES, STORAGE_KEY } from '@constants/theme';

const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
const savedTheme = localStorage.getItem(STORAGE_KEY);
const initialTheme = THEMES.includes(savedTheme) ? savedTheme : systemTheme;

// apply before React renders to avoid flash
document.documentElement.dataset.theme = initialTheme;

const useThemeStore = create((set, get) => ({
  theme: initialTheme,

  setTheme: (theme) => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(STORAGE_KEY, theme);
    set({ theme });
  },

  cycleTheme: () => {
    const next = THEMES[(THEMES.indexOf(get().theme) + 1) % THEMES.length];
    document.documentElement.dataset.theme = next;
    localStorage.setItem(STORAGE_KEY, next);
    set({ theme: next });
  },
}));

export default useThemeStore;
