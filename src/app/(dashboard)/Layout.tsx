'use client';

import React, { useState } from 'react';
import { useAuth } from '../../components/providers/auth-provider';
import { Sidebar } from '@/components/layout/sidebar';
import { Header } from '@/components/layout/header';
import { Loading } from '@/components/ui/loading';
import { redirect } from 'next/navigation';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, isLoading, isAuthenticated } = useAuth();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return <Loading fullScreen />;
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    redirect('/login');
  }

  // Check if user has admin permissions
  if (user && !['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-metallic-black">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-metallic-white mb-4">
            Access Denied
          </h1>
          <p className="text-metallic-silver">
            You don't have permission to access this admin dashboard.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-metallic-black">
      {/* Sidebar */}
      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
      />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
        {/* Header */}
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        
        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-metallic-black">
          <div className="container mx-auto px-6 py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}