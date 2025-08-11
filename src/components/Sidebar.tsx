import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  Upload, 
  BarChart3, 
  GitCompare,
  Settings,
  Zap,
  Link as LinkIcon,
  Search,Key
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navigation = [
  { name: 'Dashboard (Coming Soon)', href: '/app/dashboard', icon: LayoutDashboard },
      {name:"Optimize Keywords",href:"/app/keyword",icon:Key},  
  { name: 'Optimize Listings', href: '/app/optimize', icon: Zap },

  { name: 'Category & HSN Code Lookup (Coming Soon)', href: '/app/category-lookup', icon: Search },
  { name: 'Upload Reports', href: '/app/reports', icon: Upload },
  { name: 'Compare Reports', href: '/app/compare', icon: GitCompare },
  { name: 'Amazon Link Scraper', href: '/app/link-scraper', icon: LinkIcon },
  { name: 'SP-API (Coming Soon)', href: '/app/sp-api', icon: Settings },

];

export const Sidebar = ({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) => {
  return (
    <div className={collapsed ? 'w-16 bg-white border-r border-gray-200 min-h-screen transition-all duration-200' : 'w-56 bg-white border-r border-gray-200 min-h-screen transition-all duration-200'}>
      <div className="flex items-center justify-end px-4 pt-4 pb-2">
        <button
          onClick={onToggle}
          className="p-2 rounded hover:bg-gray-100 focus:outline-none"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          ) : (
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          )}
        </button>
      </div>
      <nav className="mt-4 px-2">
        <ul className="space-y-2">
          {navigation.map((item, idx) => (
            <React.Fragment key={item.name}>
              <li>
                <NavLink
                  to={item.href}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-colors',
                      isActive
                        ? 'bg-purple-50 text-purple-700 border-r-2 border-purple-700'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    )
                  }
                >
                  <item.icon className="h-5 w-5" />
                  {!collapsed && <span className="ml-3">{item.name}</span>}
                </NavLink>
              </li>
              {/* Add a separator after 'Optimize Listings' */}
              {item.name === 'Optimize Listings' && (
                <li>
                  <div className="my-2 border-b border-gray-200" />
                </li>
              )}
            </React.Fragment>
          ))}
        </ul>
      </nav>
    </div>
  );
};
