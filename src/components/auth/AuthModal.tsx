
import React, { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { LoginForm } from './LoginForm';
import { SignupForm } from './SignupForm';
import { ForgotPasswordForm } from './ForgotPasswordForm';
import { TypewriterSearchBar } from './TypewriterSearchBar';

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
      <DialogContent className="w-screen h-screen max-w-none p-0 border-0 bg-white flex items-center justify-center">
        <div className="flex w-full h-full">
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
          {/* Right side - Animated typewriter search bar */}
          <div className="w-1/2 bg-white relative flex items-center justify-center p-8">
            <TypewriterSearchBar />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
