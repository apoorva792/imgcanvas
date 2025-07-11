import { API_CONFIG } from '@/config';

export const refreshToken = async () => {
  const refresh_token = sessionStorage.getItem('refresh_token');
  if (!refresh_token) throw new Error('No refresh token');
  const res = await fetch(`${API_CONFIG.BASE_URL}/users/refresh-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token })
  });
  if (!res.ok) throw new Error('Failed to refresh token');
  const data = await res.json();
  sessionStorage.setItem('access_token', data.access_token);
  sessionStorage.setItem('refresh_token', data.refresh_token);
  return data.access_token;
};

export const updatePassword = async (newPassword: string, accessToken: string, refreshToken: string) => {
  const response = await fetch(`${API_CONFIG.BASE_URL}/users/update-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ new_password: newPassword, access_token: accessToken, refresh_token: refreshToken })
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to update password');
  }
  
  return response.json();
}; 