// import React, { useState } from "react";
// import { NavLink } from "react-router-dom";
// import {
//   LayoutDashboard,
//   Zap,
//   Key,
//   Upload,
//   GitCompare,
//   Link as LinkIcon,
//   Search,
//   Settings,
//   BarChartHorizontal,
// } from "lucide-react";
// import { cn } from "@/lib/utils";
// import {
//   Tooltip,
//   TooltipContent,
//   TooltipProvider,
//   TooltipTrigger,
// } from "@/components/ui/tooltip";

// const mainNavigation = [
//   { name: "Dashboard", key: "dashboard", href: "/app/dashboard", icon: LayoutDashboard },
//   { name: "Manage My Products", key: "manage", href: "/app/manage", icon: Key },
//   { name: "Enhance Listings", key: "enhance", href: "/app/enhance", icon: Zap },
// ];

// // Sub-navigation for each main section


// const subNavigation: Record<string, { name: string; href: string; icon: any }[]> = {
//   dashboard: [
//     { name: 'Dashboard (Coming Soon)', href: '/app/dashboard', icon: LayoutDashboard },
//   ],
//   manage: [
//     { name: 'My Bulk Listings', href: '/app/all-listings/bulk', icon: LayoutDashboard },
//     { name: 'My Manual Listings', href: '/app/all-listings/manual', icon: LayoutDashboard },
//   ],
//   enhance: [
//     { name: "Optimize Keywords", href: "/app/keyword", icon: Key }, { name: 'Optimize Listings', href: '/app/optimize', icon: Zap },
//     { name: "Category & HSN Code Lookup (Coming Soon)", href: "/app/category-lookup", icon: Search },
//     { name: "SP-API (Coming Soon)", href: "/app/sp-api", icon: Settings },
//     { name: "Upload Reports", href: "/app/reports", icon: Upload },
//     { name: "Compare Reports", href: "/app/compare", icon: GitCompare },
//     { name: "Amazon Link Scraper", href: "/app/link-scraper", icon: LinkIcon },
//   ],
// };

// export const Sidebar = ({
//   collapsed,
//   onToggle,
// }: {
//   collapsed: boolean;
//   onToggle: () => void;
// }) => {
//   const [activeMain, setActiveMain] = useState<string>("dashboard");

//   const handleMainClick = (key: string) => {
//     setActiveMain(key);
//     if (collapsed) {
//       onToggle(); // expand automatically if collapsed
//     }
//   };

//   return (
//     <div className="flex">
//       {/* Main Sidebar (fixed 3 items) */}
//       <div className="fixed top-[72px] w-16 bg-white border-r border-gray-200 h-screen flex flex-col items-center py-6 space-y-6">
//         <TooltipProvider>
//           {mainNavigation.map((item) => (
//             <Tooltip key={item.key}>
//               <TooltipTrigger asChild>
//                 <button
//                   onClick={() => handleMainClick(item.key)}
//                   className={cn(
//                     "flex items-center justify-center w-10 h-10 rounded-lg",
//                     activeMain === item.key
//                       ? "bg-purple-50 text-purple-700"
//                       : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
//                   )}
//                 >
//                   <item.icon className="h-5 w-5" />
//                 </button>
//               </TooltipTrigger>
//               <TooltipContent side="right" className="bg-white">
//                 <p>{item.name}</p>
//               </TooltipContent>
//             </Tooltip>
//           ))}
//         </TooltipProvider>
//       </div>

//       {/* Inner Sidebar (changes based on activeMain) */}
//       <div
//         className={cn(
//           "fixed top-[72px] left-16 bg-white border-r border-gray-200 h-[calc(100vh-72px)] transition-all duration-300 overflow-y-auto z-30",
//           collapsed ? "w-0" : "w-56"
//         )}
//       >
//         {/* Collapse/Expand Toggle */}
//         <div className="flex items-center justify-end px-4 pt-4 pb-2">
//           <button
//             onClick={onToggle}
//             className="p-2 rounded hover:bg-gray-100 focus:outline-none"
//           >
//             {collapsed ? (
//               <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
//               </svg>
//             ) : (
//               <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
//               </svg>
//             )}
//           </button>
//         </div>

//         {/* Sub Sidebar Navigation */}
//         {!collapsed && (
//           <nav className="mt-4 px-2">
//             <ul className="space-y-2">
//               {subNavigation[activeMain]?.map((item) => (
//                 <li key={item.name}>
//                   <NavLink
//                     to={item.href}
//                     className={({ isActive }) =>
//                       cn(
//                         "flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-colors",
//                         isActive
//                           ? "bg-purple-50 text-purple-700 border-r-2 border-purple-700"
//                           : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
//                       )
//                     }
//                   >
//                     <item.icon className="h-5 w-5 flex-shrink-0" />
//                     <span className="ml-3">{item.name}</span>
//                   </NavLink>
//                 </li>
//               ))}
//             </ul>
//           </nav>
//         )}
//       </div>
//       <div className={cn("flex-1 ml-16", collapsed ? "" : "ml-72")}></div>
//     </div>
//   );
// };

import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import { LayoutDashboard, Zap, Key } from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = {
  name: string;
  href: string;
  icon: LucideIcon;
};

const mainNavigation: NavItem[] = [
  { name: "Dashboard", href: "/app/dashboard", icon: LayoutDashboard },
  { name: "Manage Products", href: "/app/manage", icon: Key },
  { name: "Enhance Listings", href: "/app/enhance", icon: Zap },
];

export const Sidebar: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-[72px] left-0 bg-white border-r border-gray-200 h-[calc(100vh-72px)] shadow-sm z-30 transition-all duration-300",
          collapsed ? "w-16" : "w-64"
        )}
      >
        {/* Collapse/Expand Toggle */}
        <div className="flex items-center justify-end px-2 pt-4 pb-2">
          <button
            onClick={() => setCollapsed((c) => !c)}
            className=" w-full p-2 rounded hover:bg-gray-100 focus:outline-none"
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
        <nav className={cn("mt-4 px-2", collapsed && "px-0")}>
          <ul className="space-y-2">
            {mainNavigation.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <NavLink
                    to={item.href}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors",
                        collapsed ? "justify-center px-0" : "",
                        isActive
                          ? "bg-[#fff4e5] text-[#ee8243] border-r-2 border-[#ee8243]"
                          : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                      )
                    }
                  >
                    <Icon className="h-5 w-5 flex-shrink-0" />
                    {!collapsed && <span className="ml-3">{item.name}</span>}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      {/* Page Content */}
      <main className={cn("flex-1 transition-all duration-300", collapsed ? "ml-16" : "ml-64", "p-6")}>
        {/* Routed content goes here */}
      </main>
    </div>
  );
};

export default Sidebar;
