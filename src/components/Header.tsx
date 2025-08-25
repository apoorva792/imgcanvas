import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Bell, Settings, User, LogOut, GitCompare, Key, LayoutDashboard, LinkIcon, MoreHorizontal, Search, Upload, Zap } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useNavigate } from 'react-router-dom';

export const Header = () => {
  const { user, logout } = useAuth();
  const Navigate = useNavigate()

  const navigation = [
    // { name: 'Dashboard (Coming Soon)', href: '/app/dashboard', icon: LayoutDashboard },
    // { name: 'Optimize Keywords', href: '/app/keyword', icon: Key },
    // { name: 'Optimize Listings', href: '/app/optimize', icon: Zap },
    // { name: 'Category & HSN Code Lookup (Coming Soon)', href: '/app/category-lookup', icon: Search },
    { name: 'Upload Reports', href: '/app/reports', icon: Upload },
    { name: 'Compare Reports', href: '/app/compare', icon: GitCompare },
    { name: 'Amazon Link Scraper', href: '/app/link-scraper', icon: LinkIcon },
    { name: 'SP-API (Coming Soon)', href: '/app/sp-api', icon: Settings },
  ];

  return (
    <header className="fixed w-full top-0 z-50 bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 cursor-pointer" onClick={() => { Navigate("/") }}>
          <img src="/alister-logo.png" alt="aLister Logo" className="h-10 w-auto" />
        </div>

        <div className="flex items-center space-x-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-2 font-medium"
              >
                {/* <MoreHorizontal className="h-4 w-4" /> */}
                <span className="hidden sm:inline">More Features</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 bg-gray-50">
              <DropdownMenuLabel>Explore Features</DropdownMenuLabel>
              <DropdownMenuSeparator />

              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <DropdownMenuItem
                    key={item.name}
                    className="flex items-center gap-3 cursor-pointer"
                    onClick={() => Navigate(item.href)}
                  >
                    <Icon className="h-4 w-4 text-gray-600" />
                    <span>{item.name}</span>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="ghost" size="sm">
            <Bell className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm">
            <Settings className="h-4 w-4" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="flex items-center space-x-2">
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">{user?.name || user?.email}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-gray-50">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => { Navigate("/app/all-listings/bulk") }} className='cursor-pointer'>My Listings</DropdownMenuItem>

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
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};
