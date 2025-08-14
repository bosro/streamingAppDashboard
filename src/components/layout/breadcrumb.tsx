'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ReactNode;
}

interface BreadcrumbProps {
  items?: BreadcrumbItem[];
  className?: string;
  separator?: React.ReactNode;
  showHome?: boolean;
}

// Route to label mapping
const routeLabels: Record<string, string> = {
  '/analytics': 'Analytics',
  '/content': 'Content',
  '/content/create': 'Create Content',
  '/products': 'Products',
  '/products/create': 'Create Product',
  '/orders': 'Orders',
  '/users': 'Users',
  '/settings': 'Settings',
  '/login': 'Login',
  '/forgot-password': 'Forgot Password',
};

// Generate breadcrumb items from pathname
const generateBreadcrumbItems = (pathname: string): BreadcrumbItem[] => {
  const segments = pathname.split('/').filter(Boolean);
  const items: BreadcrumbItem[] = [];

  let currentPath = '';
  
  segments.forEach((segment, index) => {
    currentPath += `/${segment}`;
    
    // Skip dynamic route segments (they start with [ or are UUIDs)
    if (segment.startsWith('[') || /^[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}$/i.test(segment)) {
      return;
    }

    const label = routeLabels[currentPath] || segment.charAt(0).toUpperCase() + segment.slice(1);
    const isLast = index === segments.length - 1;

    items.push({
      label,
      href: isLast ? undefined : currentPath,
    });
  });

  return items;
};

export const Breadcrumb: React.FC<BreadcrumbProps> = ({
  items,
  className,
  separator = <ChevronRight className="h-4 w-4 text-metallic-lightGray" />,
  showHome = true,
}) => {
  const pathname = usePathname();
  
  // Use provided items or generate from pathname
  const breadcrumbItems = items || generateBreadcrumbItems(pathname);
  
  // Don't show breadcrumb on auth pages or root
  if (pathname === '/' || pathname.startsWith('/login') || pathname.startsWith('/forgot-password')) {
    return null;
  }

  return (
    <nav
      className={cn('flex items-center space-x-1 text-sm', className)}
      aria-label="Breadcrumb"
    >
      {showHome && (
        <>
          <Link
            href="/analytics"
            className="flex items-center text-metallic-silver hover:text-metallic-white transition-colors"
          >
            <Home className="h-4 w-4" />
            <span className="sr-only">Home</span>
          </Link>
          
          {breadcrumbItems.length > 0 && (
            <span className="flex items-center">
              {separator}
            </span>
          )}
        </>
      )}

      {breadcrumbItems.map((item, index) => (
        <React.Fragment key={index}>
          {item.href ? (
            <Link
              href={item.href}
              className="flex items-center text-metallic-silver hover:text-metallic-white transition-colors"
            >
              {item.icon}
              <span className={cn(item.icon && 'ml-1')}>{item.label}</span>
            </Link>
          ) : (
            <span className="flex items-center text-metallic-white font-medium">
              {item.icon}
              <span className={cn(item.icon && 'ml-1')}>{item.label}</span>
            </span>
          )}
          
          {index < breadcrumbItems.length - 1 && (
            <span className="flex items-center">
              {separator}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

// Breadcrumb with custom items
export const CustomBreadcrumb: React.FC<{
  items: BreadcrumbItem[];
  className?: string;
}> = ({ items, className }) => (
  <Breadcrumb items={items} className={className} />
);

// Page header with breadcrumb
interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbItems?: BreadcrumbItem[];
  actions?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  breadcrumbItems,
  actions,
  className,
}) => (
  <div className={cn('space-y-4', className)}>
    <Breadcrumb items={breadcrumbItems} />
    
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-3xl font-bold text-metallic-white">{title}</h1>
        {description && (
          <p className="mt-2 text-metallic-silver">{description}</p>
        )}
      </div>
      
      {actions && <div className="flex items-center space-x-2">{actions}</div>}
    </div>
  </div>
);

// Breadcrumb separator variants
export const BreadcrumbSeparators = {
  ChevronRight: <ChevronRight className="h-4 w-4 text-metallic-lightGray" />,
  Slash: <span className="text-metallic-lightGray">/</span>,
  Dot: <span className="text-metallic-lightGray">•</span>,
  Arrow: <span className="text-metallic-lightGray">→</span>,
};

export default Breadcrumb;