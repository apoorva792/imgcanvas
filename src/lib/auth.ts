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