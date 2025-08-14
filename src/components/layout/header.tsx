'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Menu, Bell, Search, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTheme } from 'next-themes';
import { useAuth } from '../providers/auth-provider';

interface HeaderProps {
  onMenuToggle: () => void;
}

const pageTitles: Record<string, string> = {
  '/analytics': 'Analytics Dashboard',
  '/content': 'Content Management',
  '/products': 'Product Management',
  '/orders': 'Order Management',
  '/users': 'User Management',
  '/settings': 'Settings',
};

export const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();

  const pageTitle = pageTitles[pathname] || 'Dashboard';

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-metallic-lightGray bg-metallic-darkGray/80 backdrop-blur-sm">
      <div className="flex h-16 items-center justify-between px-4 lg:px-6">
        {/* Left section */}
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onMenuToggle}
            className="lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </Button>
          
          <div>
            <h1 className="text-xl font-semibold text-metallic-white">
              {pageTitle}
            </h1>
            <p className="text-sm text-metallic-silver">
              Welcome back, {user?.name}
            </p>
          </div>
        </div>

        {/* Center section - Search (hidden on mobile) */}
        <div className="hidden md:flex flex-1 max-w-lg mx-8">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-metallic-lightGray" />
            <Input
              placeholder="Search..."
              className="pl-10 bg-metallic-black/50"
            />
          </div>
        </div>

        {/* Right section */}
        <div className="flex items-center space-x-2">
          {/* Theme toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="hidden sm:flex"
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </Button>

          {/* Notifications */}
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-status-error text-xs text-white flex items-center justify-center">
              3
            </span>
          </Button>

          {/* User avatar */}
          <Button
            variant="ghost"
            className="relative h-10 w-10 rounded-full bg-accent-500 hover:bg-accent-600"
          >
            <span className="text-metallic-black font-semibold text-sm">
              {user?.name?.charAt(0).toUpperCase()}
            </span>
          </Button>
        </div>
      </div>
    </header>
  );
};