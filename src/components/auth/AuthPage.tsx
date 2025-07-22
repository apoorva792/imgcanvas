import React, { useState } from 'react';
import { LoginForm } from './LoginForm';
import { SignupForm } from './SignupForm';
import { ForgotPasswordForm } from './ForgotPasswordForm';
import { TypewriterSearchBar } from './TypewriterSearchBar';
import logo from '/public/alister-logo.png';

export const AuthPage: React.FC = () => {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot-password'>('login');

  const handleSwitchToSignup = () => setMode('signup');
  const handleSwitchToLogin = () => setMode('login');
  const handleSwitchToForgotPassword = () => setMode('forgot-password');

  return (
    <div className="flex w-full h-screen">
      {/* Left: Logo at top left, form centered below */}
      <div className="w-1/2 h-full flex flex-col bg-white">
        <div className="w-full flex-none px-12 pt-8 pb-2">
          <img src={logo} alt="aLister logo" className="h-14 w-auto" />
        </div>
        <div className="flex-1 flex flex-col justify-center items-center px-12">
          <div className="w-full max-w-md">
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
        </div>
      </div>
      {/* Right: Gradient, Headline, Subtext, Search Bar */}
      <div className="w-1/2 h-full flex flex-col justify-center items-end relative overflow-hidden" style={{
        background: 'linear-gradient(120deg, #fff 0%, #ffe5b4 100%)',
      }}>
        {/* Abstract background shape */}
        <svg
          className="absolute top-0 left-0 w-full h-full opacity-10 z-0 pointer-events-none"
          width="100%"
          height="100%"
          viewBox="0 0 800 800"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
        >
          <ellipse cx="650" cy="180" rx="280" ry="120" fill="#FBBF24" />
          <ellipse cx="350" cy="650" rx="180" ry="60" fill="#FDE68A" />
          <rect x="600" y="500" width="120" height="50" rx="20" fill="#FBBF24" />
        </svg>
        {/* Amazon-themed illustration: product box and graph, with subtle floating animation */}
        <svg
          className="absolute bottom-24 left-24 opacity-20 z-0 animate-float-slow"
          width="120"
          height="100"
          viewBox="0 0 120 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="10" y="40" width="100" height="40" rx="8" fill="#fff" stroke="#FBBF24" strokeWidth="3" />
          <rect x="30" y="60" width="20" height="10" rx="2" fill="#FBBF24" />
          <rect x="70" y="55" width="30" height="15" rx="3" fill="#FDE68A" />
          <rect x="50" y="70" width="15" height="7" rx="2" fill="#FBBF24" />
          {/* Graph bars */}
          <rect x="20" y="30" width="8" height="20" rx="2" fill="#FBBF24" />
          <rect x="35" y="20" width="8" height="30" rx="2" fill="#FDE68A" />
          <rect x="50" y="25" width="8" height="25" rx="2" fill="#FBBF24" />
        </svg>
        {/* Amazon box watermark */}
        <svg
          className="absolute bottom-8 right-8 opacity-10 z-0 pointer-events-none"
          width="180"
          height="120"
          viewBox="0 0 180 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="20" y="40" width="140" height="60" rx="12" fill="#FBBF24" />
          <rect x="30" y="50" width="120" height="40" rx="8" fill="#fff" />
          <rect x="60" y="70" width="60" height="10" rx="5" fill="#FBBF24" />
          <rect x="80" y="60" width="20" height="5" rx="2.5" fill="#FBBF24" />
        </svg>
        {/* Headline, subtext, and search bar stacked, right-aligned, and vertically centered */}
        <div className="relative z-10 w-full h-full flex flex-col justify-center items-center gap-8 text-center max-w-2xl mx-auto px-8">
          <h2 className="text-5xl font-extrabold text-gray-900 leading-tight">
            The fastest way to optimize your Amazon listings
          </h2>
          <p className="text-xl text-gray-700 font-medium">
            Smart tools to list faster, rank higher, and sell more on Amazon.
          </p>
          <div className="w-full flex justify-center">
            <TypewriterSearchBar />
          </div>
        </div>
      </div>
    </div>
  );
}; 