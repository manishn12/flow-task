import api from '@utils/axiosInstance';

import { apiVersionV1 } from '@utils/axiosInstance';

export const fetchUserProfile = async (apiVersion = apiVersionV1) => {
  try {
    const response = await api.get(`${apiVersion}/auth/me`);
    return response.data;
  } catch(err) {
    console.error(err);
    throw err;
  }
};

export const handleLogout = async (apiVersion = apiVersionV1) => {
  try {
    const response = await api.post(`${apiVersion}/auth/logout`);
    return response.data;
  } catch(err) {
    console.error(err);
    throw err;
  }
}