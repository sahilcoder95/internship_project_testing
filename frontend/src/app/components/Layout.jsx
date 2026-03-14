import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useMockBackend } from '@/app/context/MockBackendContext';
import { ChevronDown, ChevronRight } from "lucide-react";

import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  BarChart3, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Moon,
  Sun,
  User as UserIcon,
  Bell,
  FileText
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

export default function Layout() {
  const { user, logout } = useMockBackend();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openLedger, setOpenLedger] = useState(false);


  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

const navItems = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },

  { label: 'Customers', path: '/customers', icon: Users },

  { label: 'Suppliers', path: '/suppliers', icon: Users },

  {
    label: 'Ledger',
    icon: BookOpen,
    children: [
      { label: 'Customer Ledger', path: '/customers' },
      { label: 'Supplier Ledger', path: '/suppliers' },
    ],
  },
  { label: 'Invoices', path: '/invoices', icon: FileText },   

  { label: 'Reports', path: '/reports', icon: BarChart3 },

  { label: 'Settings', path: '/settings', icon: Settings },
    { label: 'Profile ', path: '/profile ', icon: UserIcon },

];



  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 overflow-hidden">
      <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 shadow-sm z-20">
        <div className="p-6 flex items-center gap-3">
          <div className="">
          </div>
          <span className="font-bold text-xl text-gray-800 dark:text-white">LedgerBook</span>
        </div>

      <nav className="flex-1 px-4 py-4 space-y-1">

  {navItems.map((item) => {

if (item.children) {
  return (
    <div key={item.label}>

      <button
        onClick={() => setOpenLedger(!openLedger)}
        className="flex items-center justify-between w-full px-4 py-3 rounded-lg 
        text-sm font-medium text-gray-600 dark:text-gray-400 
        hover:bg-gray-50 dark:hover:bg-gray-700/50"
      >
        <div className="flex items-center gap-3">
          <item.icon className="w-5 h-5" />
          {item.label}
        </div>

        {openLedger ? (
          <ChevronDown className="w-4 h-4" />
        ) : (
          <ChevronRight className="w-4 h-4" />
        )}
      </button>

      {openLedger && (
        <div className="ml-10 mt-1 space-y-1">

          {item.children.map((sub) => (
            <NavLink
              key={sub.path}
              to={sub.path}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-md text-sm transition-colors ${
                  isActive
                    ? "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400"
                    : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                }`
              }
            >
              {sub.label}
            </NavLink>
          ))}

        </div>
      )}

    </div>
  );
}


    return (
      <NavLink
        key={item.path}
        to={item.path}
        className={({ isActive }) =>
          `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
            isActive
              ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'
          }`
        }
      >
        <item.icon className="w-5 h-5" />
        {item.label}
      </NavLink>
    );

  })}

</nav>
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl">
             <h4 className="font-semibold text-blue-900 dark:text-blue-300 text-sm">Need Help?</h4>
             <p className="text-xs text-blue-700 dark:text-blue-400 mt-1">Contact support for any issues with your ledger.</p>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 h-16 flex items-center justify-between px-4 md:px-8 shadow-sm z-10">
          <div className="flex items-center gap-4">
            <button 
              className="md:hidden p-2 text-gray-600 dark:text-gray-300"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white hidden md:block">
              {navItems.find(item => item.path === location.pathname)?.label || 'Overview'}
            </h2>
          </div>

          <div className="flex items-center gap-3 md:gap-6">
            <button 
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            
           

            <div className="h-8 w-px bg-gray-200 dark:bg-gray-700 hidden md:block"></div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 p-1.5 rounded-lg transition-colors">
                  <Avatar className="h-9 w-9 border border-gray-200 dark:border-gray-700">
                    <AvatarImage src={user?.avatar} />
                    <AvatarFallback className="bg-blue-100 text-blue-700 font-medium">
                      {user?.name?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-left hidden md:block">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-200">{user?.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{user?.role}</p>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 mt-5 " >
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />

              
                <DropdownMenuItem onClick={() => navigate('/profile')}>
                  <UserIcon className="mr-2 h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate('/settings')}>
                  <Settings className="mr-2 h-4 w-4" />
                  setting
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-red-600" onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden bg-gray-800/50 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}>
            <div className="absolute left-0 top-0 bottom-0 w-64 bg-white dark:bg-gray-800 shadow-xl p-4" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2">
                   <div className="bg-blue-600 p-1.5 rounded-lg">
                      <BookOpen className="text-white w-5 h-5" />
                   </div>
                   <span className="font-bold text-lg text-gray-800 dark:text-white">LedgerBook</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)}>
                  <X className="w-6 h-6 text-gray-500" />
                </button>
              </div>
              <nav className="space-y-1">
              {navItems.map((item) => (
  <NavLink
    key={item.path || item.label}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={({ isActive }) => 
                      `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                        isActive 
                          ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400' 
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                      }`
                    }
                  >

                    <item.icon className="w-5 h-5" />
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>
          </div>
        )}

        <main className="flex-1 overflow-auto p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
