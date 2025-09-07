import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

export const Layout = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex w-full justify-center pl-0 md:pl-16">
        <main className={sidebarCollapsed ? 'w-full mt-18' : 'w-full mt-18'}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};
