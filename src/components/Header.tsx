import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Bell, Settings, User, LogOut, GitCompare, Key, LayoutDashboard, LinkIcon, MoreHorizontal, Search, Upload, Zap, Drum, Database } from 'lucide-react';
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
  const navigate = useNavigate()

  const navigation = [
    // { name: 'Dashboard (Coming Soon)', href: '/app/dashboard', icon: LayoutDashboard },
    // { name: 'Optimize Keywords', href: '/app/keyword', icon: Key },
    // { name: 'Optimize Listings', href: '/app/optimize', icon: Zap },
    // { name: 'Category & HSN Code Lookup (Coming Soon)', href: '/app/category-lookup', icon: Search },
    { subtitle: "Upload reports to analize", title: 'Upload Reports', href: '/app/reports', icon: Upload },
    { subtitle: "Compare the reports and get which is best", title: 'Compare Reports', href: '/app/compare', icon: GitCompare },
    { subtitle: "Scrape your amazon product and optimize it", title: 'Amazon Link Scraper', href: '/app/link-scraper', icon: LinkIcon },
    { subtitle: "SP-API will help you integrate this in your product", title: 'SP-API (Coming Soon)', href: '/app/sp-api', icon: Settings },
  ];

  return (
    <header className="fixed w-full top-0 z-50 bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-end space-x-4 cursor-pointer" onClick={() => { navigate("/") }}>
          <img src="/alister-logo.png" alt="aLister Logo" className="h-10 w-auto mr-35" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-2 font-medium"
              >
                <Database size={10} />
                <span className="sm:inline flex justify-center items-center gap-2">

                  Tools</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              className="grid grid-cols-4 gap-4 p-4 bg-white shadow-lg rounded-xl w-full max-w-[1000px]"
            >
              {navigation.map((item, idx) => {
                const Icon = item.icon;
                const isActive = idx === 0;

                // just for demo: make first one "active"
                return (
                  <DropdownMenuItem
                    key={item.title}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(item.href);
                    }}
                    className={`
    group flex flex-col items-center justify-center gap-2 rounded-xl border cursor-pointer p-6 transition
    bg-gray-50 hover:bg-orange-50 hover:border-orange-200
  `}
                  >
                    <div
                      className={`
      p-3 rounded-full bg-gray-100 text-gray-400
      group-hover:bg-orange-100 group-hover:text-orange-500
    `}
                    >
                      <Icon className="h-6 w-6" />
                    </div>

                    <span
                      className={`
      text-sm font-bold text-gray-700
      group-hover:text-orange-600
    `}
                    >
                      {item.title}
                    </span>

                    <span
                      className={`
      text-xs text-center text-gray-500
      group-hover:text-orange-500
    `}
                    >
                      {item.subtitle}
                    </span>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>


        <div className="flex items-center space-x-4">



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
              <DropdownMenuItem onClick={() => { navigate("/app/all-listings/bulk") }} className='cursor-pointer'>My Listings</DropdownMenuItem>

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
