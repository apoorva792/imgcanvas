
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/contexts/AuthContext';
import { Mail, Lock, HelpCircle } from 'lucide-react';
import { useNavigate } from "react-router-dom";

interface LoginFormProps {
  onSwitchToSignup: () => void;
  onSwitchToForgotPassword: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSwitchToSignup, onSwitchToForgotPassword }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await login(email, password);
      navigate('/app/dashboard');
    } catch (err: any) {
      console.log('Login error:', err);
      if (err.message && err.message.toLowerCase().includes('password')) {
        setError('Wrong password');
      } else if (err.message && err.message.toLowerCase().includes('user not found')) {
        setError('User not found');
      } else if (err.message && err.message.toLowerCase().includes('wrong password')) {
        setError('Wrong password');
      } else if (err.message && err.message.toLowerCase().includes('invalid credentials')) {
        setError('Invalid credentials');
      } else {
        setError(err.message || 'Invalid email or password');
      }
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto border-0 shadow-none">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold text-center">Welcome back</CardTitle>
        <CardDescription className="text-center">
          Sign in to your A-Lister account
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-11 h-12 rounded-[10px] border border-gray-200 shadow focus:shadow-md focus:border-purple-500 focus:ring-2 focus:ring-purple-300 transition-all text-base"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-11 h-12 rounded-[10px] border border-gray-200 shadow focus:shadow-md focus:border-purple-500 focus:ring-2 focus:ring-purple-300 transition-all text-base"
                required
              />
            </div>
          </div>

          <div className="flex justify-end -mt-1 mb-1">
            <button
              type="button"
              onClick={onSwitchToForgotPassword}
              className="text-sm text-secondary hover:underline flex items-center gap-1"
            >
              <HelpCircle className="h-4 w-4" />
              Forgot Password?
            </button>
          </div>

          <Button
            type="submit"
            className="w-full h-12 rounded-[10px] bg-gradient-to-r from-yellow-400 to-orange-400 shadow-md hover:shadow-xl hover:scale-[1.04] hover:brightness-105 transition-all text-white font-semibold text-lg focus:outline-none focus:ring-2 focus:ring-yellow-300 disabled:opacity-60"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <div className="text-center text-sm">
          <span className="text-muted-foreground">Don't have an account? </span>
          <button
            type="button"
            onClick={onSwitchToSignup}
            className="text-secondary hover:underline font-medium"
          >
            Sign up
          </button>
        </div>
      </CardContent>
    </Card>
  );
};
