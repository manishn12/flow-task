import axios from 'axios';
import { API_BASE_URL } from './env';

export const apiVersionV1 = '/v1';
export const apiVersionV2 = '/v2';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

let isRefreshing = false;
let queue = [];

const processQueue = (error) => {
  queue.forEach(({resolve, reject}) => error ? reject(error) : resolve());
  queue = [];
}

api.interceptors.response.use((response) => response, async (error) => {
  const original = error.config;
  console.log('error config', original, error);
  error.message = error.response?.data?.error_message || 'Something went wrong, please try again later!'
  const is401 = error.response?.status === 401;
  const isRefreshEndpoint = original.url?.includes('/rotate-token');
  const alreadyRetried = original._retry;

  if (!is401 || isRefreshEndpoint || alreadyRetried || original._skipRedirect) {
    return Promise.reject(error);
  }

  if (isRefreshing) {
    return new Promise((resolve, reject) => {
      queue.push({resolve, reject});
    }).then(() => api(original))
      .catch((err) => Promise.reject(err));
  }

  original._retry = true;
  isRefreshing = true;

  try {
    await api.post(`${apiVersionV1}/auth/rotate-token`);
    processQueue(null);
    return api(original);
  } catch (refreshError) {
    processQueue(refreshError);
    window.location.href = '/login';
    return Promise.reject(refreshError);
  } finally {
    isRefreshing = false;
  }
})

export default api;