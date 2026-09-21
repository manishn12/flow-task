export const APP_URL        = import.meta.env.VITE_APP_URL;
export const MARKETING_URL  = import.meta.env.VITE_MARKETING_URL;

export const APP_HOSTNAME = new URL(import.meta.env.VITE_APP_URL).hostname;

export const APP_ROUTES = {
  login:     `${APP_URL}/login`,
  signup:    `${APP_URL}/signup`,
  dashboard: `${APP_URL}/dashboard`,
};

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;