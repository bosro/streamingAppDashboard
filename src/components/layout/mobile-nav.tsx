'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '../providers/auth-provider';
import { Button } from '@/components/ui/button';
import {
  BarChart3,
  FileVideo,
  Package,
  ShoppingCart,
  Users,
  Settings,
  LogOut,
  X,
  Menu,
  Bell,
  Search,
  Home,
} from 'lucide-react';

const navigation = [
  {
    name: 'Analytics',
    href: '/analytics',
    icon: BarChart3,
    description: 'Dashboard overview and metrics',
  },
  {
    name: 'Content',
    href: '/content',
    icon: FileVideo,
    description: 'Manage videos and audio content',
  },
  {
    name: 'Products',
    href: '/products',
    icon: Package,
    description: 'Product catalog management',
  },
  {
    name: 'Orders',
    href: '/orders',
    icon: ShoppingCart,
    description: 'Order processing and fulfillment',
  },
  {
    name: 'Users',
    href: '/users',
    icon: Users,
    description: 'User management and permissions',
  },
  {
    name: 'Settings',
    href: '/settings',
    icon: Settings,
    description: 'Application configuration',
  },
];

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ isOpen, onClose }) => {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      onClose();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-50 bg-metallic-black/80 backdrop-blur-sm lg:hidden"
        onClick={onClose}
      />

      {/* Mobile Navigation Panel */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-full max-w-sm bg-metallic-darkGray border-r border-metallic-lightGray lg:hidden',
          'transform transition-transform duration-300 ease-in-out',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-metallic-lightGray">
            <Link href="/analytics" onClick={onClose}>
              <div className="flex items-center space-x-3">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-accent-500 to-accent-700 flex items-center justify-center">
                  <span className="text-metallic-black font-bold text-sm">MS</span>
                </div>
                <span className="text-lg font-bold text-metallic-white">
                  MyStreaming
                </span>
              </div>
            </Link>
            
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-metallic-lightGray hover:text-metallic-white"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* User Info */}
          <div className="p-4 border-b border-metallic-lightGray">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 rounded-full bg-accent-500 flex items-center justify-center">
                <span className="text-metallic-black font-semibold text-sm">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-metallic-white truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-metallic-silver truncate">
                  {user?.email}
                </p>
                <div className="mt-1">
                  <span
                    className={cn(
                      'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium',
                      user?.role === 'SUPER_ADMIN'
                        ? 'bg-purple-600 text-white'
                        : 'bg-status-info text-white'
                    )}
                  >
                    {user?.role?.replace('_', ' ')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="p-4 border-b border-metallic-lightGray">
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
                onClick={onClose}
              >
                <Search className="h-4 w-4" />
                Search
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
                onClick={onClose}
              >
                <Bell className="h-4 w-4" />
                Alerts
              </Button>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 overflow-y-auto py-4">
            <div className="space-y-1 px-2">
              {navigation.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                const Icon = item.icon;

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      'group flex items-center rounded-md px-3 py-3 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-accent-600 text-metallic-black'
                        : 'text-metallic-silver hover:bg-metallic-gray hover:text-metallic-white'
                    )}
                  >
                    <Icon
                      className={cn(
                        'mr-3 h-5 w-5 flex-shrink-0',
                        isActive
                          ? 'text-metallic-black'
                          : 'text-metallic-lightGray group-hover:text-metallic-white'
                      )}
                    />
                    <div className="flex-1">
                      <div className="font-medium">{item.name}</div>
                      <div
                        className={cn(
                          'text-xs mt-0.5',
                          isActive
                            ? 'text-metallic-black/80'
                            : 'text-metallic-silver group-hover:text-metallic-lightGray'
                        )}
                      >
                        {item.description}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Footer Actions */}
          <div className="border-t border-metallic-lightGray p-4">
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="w-full justify-start text-metallic-silver hover:text-metallic-white hover:bg-metallic-gray"
            >
              <LogOut className="mr-3 h-5 w-5" />
              Sign out
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

// Mobile Bottom Navigation (alternative approach)
export const MobileBottomNav: React.FC = () => {
  const pathname = usePathname();

  // Don't show on auth pages
  if (pathname.startsWith('/login') || pathname.startsWith('/forgot-password')) {
    return null;
  }

  const bottomNavItems = [
    { name: 'Analytics', href: '/analytics', icon: BarChart3 },
    { name: 'Content', href: '/content', icon: FileVideo },
    { name: 'Products', href: '/products', icon: Package },
    { name: 'Orders', href: '/orders', icon: ShoppingCart },
    { name: 'More', href: '/settings', icon: Menu },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-metallic-darkGray border-t border-metallic-lightGray md:hidden">
      <div className="grid grid-cols-5">
        {bottomNavItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center py-2 px-1 text-xs font-medium transition-colors',
                isActive
                  ? 'text-accent-500'
                  : 'text-metallic-lightGray hover:text-metallic-white'
              )}
            >
              <Icon className="h-5 w-5 mb-1" />
              <span className="truncate">{item.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

// Mobile Header with hamburger menu
interface MobileHeaderProps {
  onMenuToggle: () => void;
  title?: string;
}

export const MobileHeader: React.FC<MobileHeaderProps> = ({
  onMenuToggle,
  title = 'Dashboard',
}) => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-metallic-lightGray bg-metallic-darkGray/95 backdrop-blur-sm md:hidden">
      <div className="flex h-14 items-center justify-between px-4">
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onMenuToggle}
            className="text-metallic-lightGray hover:text-metallic-white"
          >
            <Menu className="h-5 w-5" />
          </Button>
          
          <h1 className="text-lg font-semibold text-metallic-white">
            {title}
          </h1>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="icon"
            className="text-metallic-lightGray hover:text-metallic-white"
          >
            <Bell className="h-5 w-5" />
          </Button>
          
          <div className="h-8 w-8 rounded-full bg-accent-500 flex items-center justify-center">
            <span className="text-metallic-black font-semibold text-sm">
              {user?.name?.charAt(0).toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default MobileNav;