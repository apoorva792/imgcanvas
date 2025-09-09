import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Bell, Settings, User, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { TrackedButton } from "./ButtonTracker";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
const { user, logout } = useAuth();
const navigate= useNavigate()

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <img src="/alister-logo.png" alt="aLister Logo" className="h-10 w-auto" />
        </div>
        
        <div className="flex items-center space-x-6">
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <button onClick={() => navigate('/contact')} className="text-gray-700 hover:text-gray-900">Contact Us</button>
            <button onClick={() => navigate('/privacy-policy')} className="text-gray-700 hover:text-gray-900">Privacy Policy</button>
            <button onClick={() => navigate('/terms-of-service')} className="text-gray-700 hover:text-gray-900">Terms of Service</button>
          </nav>
          {/* <Button variant="ghost" size="sm">
            <Bell className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm">
            <Settings className="h-4 w-4" />
          </Button> */}
          {!user&&            
          <TrackedButton
      trackingName="signup_start_free_trial"
      trackingContext={{ location: 'HeroSection' }}
      onClick={() => navigate('/login')}
      className="bg-gradient-to-r from-orange-500 to-yellow-400 text-white px-6 py-2 rounded-lg hover:from-orange-600 hover:to-yellow-500 transition-all duration-200 shadow-md hover:shadow-lg"
    >
      SignUp/Start Free Trial
    </TrackedButton>
    }
          
          {/* <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="flex items-center space-x-2">
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">{user?.name || user?.email}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="flex items-center">
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem className="flex items-center">
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="flex items-center text-red-600"
                onClick={logout}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu> */}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
