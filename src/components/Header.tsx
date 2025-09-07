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

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(true);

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

  const pageNavigation = [
    { name: 'Dashboard', href: '/app/dashboard', icon: LayoutDashboard },
    { name: 'Manage Products', href: '/app/manage', icon: Drum },
    { name: 'Enhance Listings', href: '/app/enhance', icon: GitCompare },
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

        {/* Sidebar for desktop and sliding sidebar for mobile */}
        <>
          {/* Desktop Sidebar */}
          <aside
            className={`hidden md:flex flex-col fixed top-[72px] left-0 bg-white border-r border-gray-200 h-[calc(100vh-72px)] shadow-sm z-30 transition-all duration-300 ${collapsed ? "w-16" : "w-64"} `}
          >
            <div className="flex items-center justify-end px-2 pt-4 pb-2">
              <button
                onClick={() => setCollapsed((c) => !c)}
                className="w-full p-2 rounded hover:bg-gray-100 focus:outline-none"
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                {collapsed ? (
                  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                ) : (
                  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                )}
              </button>
            </div>
            <nav className={`mt-4 px-2 ${collapsed ? "px-0" : ""}`}>
              <ul className="space-y-2">
                {pageNavigation.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <button
                        onClick={() => {  
                          setCollapsed(true);
                          navigate(item.href);
                        }}
                        className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${collapsed ? "justify-center px-0" : ""} text-gray-700 hover:bg-gray-50 hover:text-gray-900`}
                      >
                        <Icon className="h-5 w-5 flex-shrink-0" />
                        {!collapsed && <span className="ml-3">{item.name}</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>

          {/* Mobile Sliding Sidebar */}
          <div className={`md:hidden fixed top-0 left-0 h-full z-40 transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} w-64 bg-white border-r border-gray-200 shadow-lg`}>
            <div className="flex items-center justify-between px-4 py-4 border-b">
              <img src="/alister-logo.png" alt="aLister Logo" className="h-8 w-auto" />
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-2 rounded hover:bg-gray-100 focus:outline-none"
                aria-label="Close sidebar"
              >
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            </div>
            <nav className="mt-4 px-2">
              <ul className="space-y-2">
                {pageNavigation.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <button
                        onClick={() => {
                          navigate(item.href);
                          setSidebarOpen(false);
                        }}
                        className="flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors text-gray-700 hover:bg-gray-50 hover:text-gray-900 w-full"
                      >
                        <Icon className="h-5 w-5 flex-shrink-0" />
                        <span className="ml-3">{item.name}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          {/* Mobile Sidebar Toggle Arrow */}
          {!sidebarOpen && (
            <button
              className="md:hidden fixed top-1/2 left-0 z-50 bg-white border border-gray-200 rounded-r-full p-2 shadow transition hover:bg-orange-50"
              style={{ transform: "translateY(-50%)" }}
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}
        </>

        <div className="flex items-center space-x-4">
          <Button className='bg-white text-black hover:bg-[#ed8242] hover:text-white' size="sm">
            <Bell className="h-4 w-4" />
          </Button>
          <Button className='bg-white text-black hover:bg-[#ed8242] hover:text-white' size="sm">
            <Settings className="h-4 w-4" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" className="flex items-center space-x-2 bg-white text-black hover:bg-[#ed8242] hover:text-white">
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
