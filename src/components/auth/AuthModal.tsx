
import React, { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { LoginForm } from './LoginForm';
import { SignupForm } from './SignupForm';
import { ForgotPasswordForm } from './ForgotPasswordForm';
import { AnimatedSearchBar } from './AnimatedSearchBar';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: 'login' | 'signup';
}

export const AuthModal: React.FC<AuthModalProps> = ({ 
  isOpen, 
  onClose, 
  defaultMode = 'login' 
}) => {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot-password'>(defaultMode);

  const handleSwitchToSignup = () => setMode('signup');
  const handleSwitchToLogin = () => setMode('login');
  const handleSwitchToForgotPassword = () => setMode('forgot-password');

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-6xl p-0 border-0 bg-white">
        <div className="flex min-h-[600px]">
          {/* Left side - Auth Form */}
          <div className="w-1/2 p-8 flex items-center justify-center">
            {mode === 'login' ? (
              <LoginForm 
                onSwitchToSignup={handleSwitchToSignup} 
                onSwitchToForgotPassword={handleSwitchToForgotPassword}
              />
            ) : mode === 'signup' ? (
              <SignupForm onSwitchToLogin={handleSwitchToLogin} />
            ) : (
              <ForgotPasswordForm onSwitchToLogin={handleSwitchToLogin} />
            )}
          </div>
          
          {/* Right side - Animated Search Bar */}
          <div className="w-1/2 bg-gradient-to-br from-yellow-400 via-yellow-500 to-orange-400 flex items-center justify-center p-8">
            <AnimatedSearchBar />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
