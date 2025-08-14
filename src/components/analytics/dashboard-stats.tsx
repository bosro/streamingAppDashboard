'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { dashboardApi } from '@/lib/api';
import { Loading, Skeleton } from '@/components/ui/loading';
import {
  Users,
  DollarSign,
  ShoppingCart,
  FileVideo,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down';
  icon: React.ElementType;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, change, trend, icon: Icon }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium text-metallic-silver">
        {title}
      </CardTitle>
      <Icon className="h-4 w-4 text-metallic-lightGray" />
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold text-metallic-white">{value}</div>
      <div className="flex items-center space-x-2 text-xs">
        {trend === 'up' ? (
          <TrendingUp className="h-3 w-3 text-status-success" />
        ) : (
          <TrendingDown className="h-3 w-3 text-status-error" />
        )}
        <span
          className={
            trend === 'up' ? 'text-status-success' : 'text-status-error'
          }
        >
          {change}
        </span>
        <span className="text-metallic-silver">from last month</span>
      </div>
    </CardContent>
  </Card>
);

const StatSkeleton: React.FC = () => (
  <Card>
    <CardHeader>
      <Skeleton className="h-4 w-24" />
    </CardHeader>
    <CardContent>
      <Skeleton className="h-8 w-20 mb-2" />
      <Skeleton className="h-3 w-32" />
    </CardContent>
  </Card>
);

export const DashboardStats: React.FC = () => {
  const { data: analytics, isLoading, error } = useQuery({
    queryKey: ['dashboard-analytics'],
    queryFn: () => dashboardApi.getAnalytics(),
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-40">
          <p className="text-status-error">Failed to load analytics data</p>
        </CardContent>
      </Card>
    );
  }

  const stats = analytics?.data?.analytics;

  const statsData = [
    {
      title: 'Total Users',
      value: stats?.users?.total?.toLocaleString() || '0',
      change: `+${stats?.users?.newThisMonth || 0}`,
      trend: 'up' as const,
      icon: Users,
    },
    {
      title: 'Revenue',
      value: `$${(stats?.revenue?.total / 100)?.toLocaleString() || '0'}`,
      change: `+$${((stats?.revenue?.thisMonth || 0) / 100)?.toLocaleString()}`,
      trend: 'up' as const,
      icon: DollarSign,
    },
    {
      title: 'Orders',
      value: stats?.orders?.total?.toLocaleString() || '0',
      change: `+${stats?.orders?.thisMonth || 0}`,
      trend: 'up' as const,
      icon: ShoppingCart,
    },
    {
      title: 'Content',
      value: stats?.content?.total?.toLocaleString() || '0',
      change: `${stats?.content?.downloads || 0} downloads`,
      trend: 'up' as const,
      icon: FileVideo,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statsData.map((stat, index) => (
        <StatCard key={index} {...stat} />
      ))}
    </div>
  );
};