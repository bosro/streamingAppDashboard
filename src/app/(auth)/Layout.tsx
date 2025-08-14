
'use client';

import React from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { redirect } from 'next/navigation';
import { Loading } from '@/components/ui/loading';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuth();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return <Loading fullScreen />;
  }

  // Redirect to dashboard if already authenticated
  if (isAuthenticated) {
    redirect('/analytics');
  }

  return <>{children}</>;
}
