import React, { createContext, useContext, useState, useEffect } from 'react';
import { API_CONFIG } from '@/config';
import { useWebSocket } from './WebSocketContext';
import { trackError } from '@/components/ButtonTracker';
import { usePostHog } from 'posthog-js/react';

interface User {
  id: string;
  email: string;
  name?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name?: string) => Promise<{ status: 'success' | 'already_registered' | 'error', message: string }>;
  loginWithPasskey: () => Promise<void>;
  registerPasskey: () => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const webSocket = useWebSocket();
  const posthog = usePostHog();

  // Helper: fetch user info from backend
  const fetchUser = async (token: string) => {
    const res = await fetch(`${API_CONFIG.BASE_URL}/users/me`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Failed to fetch user');
    return res.json();
  };

  // Helper: refresh access token
  const refreshToken = async () => {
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

  useEffect(() => {
    // Check for existing session on mount
    const storedUser = sessionStorage.getItem('user');
    const access_token = sessionStorage.getItem('access_token');
    if (storedUser && access_token) {
      setUser(JSON.parse(storedUser));
      setLoading(false);
      // Optionally, revalidate user with backend
      fetchUser(access_token)
        .then(userData => {
          setUser(userData);
          sessionStorage.setItem('user', JSON.stringify(userData));
        })
        .catch(() => {
          // Try refresh token if access token is invalid
          refreshToken()
            .then(newToken => fetchUser(newToken))
            .then(userData => {
              setUser(userData);
              sessionStorage.setItem('user', JSON.stringify(userData));
            })
            .catch(() => {
              setUser(null);
              sessionStorage.clear();
            })
            .finally(() => setLoading(false));
        });
      // Connect WebSocket if user_id and session_id are present
      const user_id = sessionStorage.getItem('user_id');
      const session_id = sessionStorage.getItem('session_id');
      if (user_id && session_id) {
        webSocket.connect();
      }
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_CONFIG.BASE_URL}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        console.log('Login response error:', { status: res.status, errorData }); // Debug log
        // Provide more specific error messages
        if (res.status === 401) {
          if (errorData.message && errorData.message.toLowerCase().includes('password')) {
            throw new Error('Wrong password');
          } else if (errorData.message && errorData.message.toLowerCase().includes('user not found')) {
            throw new Error('User not found');
          } else {
            throw new Error('Wrong password');
          }
        } else {
          throw new Error(errorData.message || 'Login failed');
        }
      }
      const data = await res.json();
      let userData;
      if (data.user) {
        userData = data.user;
      } else if (data.user_id) {
        userData = { id: data.user_id, email };
      } else {
        userData = undefined;
      }
      const { access_token, refresh_token, user_id, session_id } = data;
      sessionStorage.setItem('access_token', access_token);
      sessionStorage.setItem('refresh_token', refresh_token);
      sessionStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      // Store user_id and session_id for WebSocket
      if (user_id) sessionStorage.setItem('user_id', user_id);
      if (session_id) sessionStorage.setItem('session_id', session_id);
      // Connect WebSocket after login
      webSocket.connect();
    } catch (error: any) {
      trackError(error, { location: 'login', type: 'auth' }, posthog, user);
      throw new Error(error.message || 'Login failed');

    } finally {
      setLoading(false);
    }
  };

  const signup = async (email: string, password: string, name?: string): Promise<{ status: 'success' | 'already_registered' | 'error', message: string }> => {
    setLoading(true);
    try {
      const res = await fetch(`${API_CONFIG.BASE_URL}/users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name })
      });
      if (res.ok) {
        // Assume backend sends verification email on success
        return { status: 'success', message: 'Verification link sent to your email' };
      } else {
        const errorData = await res.json().catch(() => ({}));
        console.log('Signup response error:', { status: res.status, errorData }); // Debug log
        if (errorData.message && errorData.message.toLowerCase().includes('already registered')) {
          return { status: 'already_registered', message: 'User already registered' };
        }
        return { status: 'error', message: errorData.message || 'Signup failed' };
      }
    } catch (error: any) {
      trackError(error, { location: 'signup', type: 'auth' }, posthog, user);
      return { status: 'error', message: error.message || 'Signup failed' };
    } finally {
      setLoading(false);
    }
  };

  const loginWithPasskey = async () => {
    setLoading(true);
    try {
      // Check if WebAuthn is supported
      if (!window.PublicKeyCredential) {
        throw new Error('Passkeys are not supported in this browser');
      }
      // Simulate passkey authentication
      const credential = await navigator.credentials.get({
        publicKey: {
          challenge: new Uint8Array(32),
          allowCredentials: [],
          userVerification: 'preferred'
        }
      });
      if (credential) {
        // You may want to implement passkey login with your backend here
        throw new Error('Passkey login not implemented');
      }
    } catch (error: any) {
      trackError(error, { location: 'loginwithpasskey', type: 'auth' }, posthog, user);
      throw new Error(error.message || 'Passkey authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const registerPasskey = async () => {
    setLoading(true);
    try {
      if (!window.PublicKeyCredential) {
        throw new Error('Passkeys are not supported in this browser');
      }
      // Simulate passkey registration
      const credential = await navigator.credentials.create({
        publicKey: {
          challenge: new Uint8Array(32),
          rp: { name: 'A-Lister' },
          user: {
            id: new Uint8Array(16),
            name: user?.email || 'user@example.com',
            displayName: user?.name || 'User'
          },
          pubKeyCredParams: [{ alg: -7, type: 'public-key' }],
          authenticatorSelection: {
            userVerification: 'preferred'
          }
        }
      });
      if (credential) {
        // You may want to implement passkey registration with your backend here
        console.log('Passkey registered successfully');
      }
    } catch (error: any) {
      trackError(error, { location: 'registerwithpasskey', type: 'auth' }, posthog, user);
      throw new Error(error.message || 'Passkey registration failed');
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('refresh_token');
    sessionStorage.removeItem('user_id');
    sessionStorage.removeItem('session_id');
    // Disconnect WebSocket on logout
    webSocket.disconnect();
  };

  const value = {
    user,
    login,
    signup,
    loginWithPasskey,
    registerPasskey,
    logout,
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
