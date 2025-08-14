'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MetricCard, ProgressChart } from '@/components/ui/chart';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  TrendingUp,
  TrendingDown,
  Users,
  DollarSign,
  ShoppingCart,
  FileVideo,
  Eye,
  Download,
  UserCheck,
  Crown,
  Activity,
  Calendar,
  Clock,
  Target,
} from 'lucide-react';

interface MetricItemProps {
  title: string;
  value: string | number;
  change?: {
    value: number;
    type: 'increase' | 'decrease';
    period: string;
  };
  icon: React.ReactNode;
  color?: string;
  className?: string;
}

const MetricItem: React.FC<MetricItemProps> = ({
  title,
  value,
  change,
  icon,
  color = 'text-accent-500',
  className,
}) => (
  <Card className={cn('p-6', className)}>
    <div className="flex items-center justify-between">
      <div className="space-y-1">
        <p className="text-sm font-medium text-metallic-silver">{title}</p>
        <p className="text-2xl font-bold text-metallic-white">{value}</p>
        {change && (
          <div className="flex items-center space-x-1">
            {change.type === 'increase' ? (
              <TrendingUp className="h-3 w-3 text-status-success" />
            ) : (
              <TrendingDown className="h-3 w-3 text-status-error" />
            )}
            <span
              className={cn(
                'text-xs font-medium',
                change.type === 'increase' ? 'text-status-success' : 'text-status-error'
              )}
            >
              {change.type === 'increase' ? '+' : '-'}{Math.abs(change.value)}%
            </span>
            <span className="text-xs text-metallic-silver">vs {change.period}</span>
          </div>
        )}
      </div>
      <div className={cn('p-3 rounded-full bg-metallic-darkGray', color)}>
        {icon}
      </div>
    </div>
  </Card>
);

// Key Performance Indicators
export const KPIMetrics: React.FC<{ data: any }> = ({ data }) => {
  const metrics = [
    {
      title: 'Total Revenue',
      value: `$${(data?.revenue?.total || 0).toLocaleString()}`,
      change: {
        value: 15.2,
        type: 'increase' as const,
        period: 'last month',
      },
      icon: <DollarSign className="h-6 w-6" />,
      color: 'text-status-success',
    },
    {
      title: 'Active Users',
      value: (data?.users?.active || 0).toLocaleString(),
      change: {
        value: 8.1,
        type: 'increase' as const,
        period: 'last week',
      },
      icon: <Users className="h-6 w-6" />,
      color: 'text-accent-500',
    },
    {
      title: 'Total Orders',
      value: (data?.orders?.total || 0).toLocaleString(),
      change: {
        value: 23.5,
        type: 'increase' as const,
        period: 'last month',
      },
      icon: <ShoppingCart className="h-6 w-6" />,
      color: 'text-status-info',
    },
    {
      title: 'Content Views',
      value: `${(data?.content?.views || 0).toLocaleString()}`,
      change: {
        value: 12.3,
        type: 'increase' as const,
        period: 'last week',
      },
      icon: <Eye className="h-6 w-6" />,
      color: 'text-purple-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric, index) => (
        <MetricItem key={index} {...metric} />
      ))}
    </div>
  );
};

// User Engagement Metrics
export const EngagementMetrics: React.FC<{ data: any }> = ({ data }) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <Activity className="h-5 w-5" />
        User Engagement
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="text-center">
          <p className="text-2xl font-bold text-metallic-white">
            {data?.engagement?.averageSessionTime || '0m'}
          </p>
          <p className="text-sm text-metallic-silver">Avg. Session Time</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-metallic-white">
            {data?.engagement?.bounceRate || '0%'}
          </p>
          <p className="text-sm text-metallic-silver">Bounce Rate</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-metallic-white">
            {data?.engagement?.returnVisitors || '0%'}
          </p>
          <p className="text-sm text-metallic-silver">Return Visitors</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-metallic-silver">Content Completion Rate</span>
            <span className="text-metallic-white">{data?.engagement?.completionRate || 0}%</span>
          </div>
          <ProgressChart
            value={data?.engagement?.completionRate || 0}
            max={100}
            color="#10B981"
          />
        </div>
        
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-metallic-silver">User Satisfaction</span>
            <span className="text-metallic-white">{data?.engagement?.satisfaction || 0}%</span>
          </div>
          <ProgressChart
            value={data?.engagement?.satisfaction || 0}
            max={100}
            color="#FFC107"
          />
        </div>
      </div>
    </CardContent>
  </Card>
);

// Revenue Breakdown
export const RevenueBreakdown: React.FC<{ data: any }> = ({ data }) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <DollarSign className="h-5 w-5" />
        Revenue Breakdown
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <p className="text-sm text-metallic-silver">Subscriptions</p>
          <p className="text-xl font-bold text-status-success">
            ${(data?.revenue?.subscriptions || 0).toLocaleString()}
          </p>
          <p className="text-xs text-metallic-silver">
            {((data?.revenue?.subscriptions || 0) / (data?.revenue?.total || 1) * 100).toFixed(1)}% of total
          </p>
        </div>
        
        <div className="space-y-2">
          <p className="text-sm text-metallic-silver">Product Sales</p>
          <p className="text-xl font-bold text-accent-500">
            ${(data?.revenue?.products || 0).toLocaleString()}
          </p>
          <p className="text-xs text-metallic-silver">
            {((data?.revenue?.products || 0) / (data?.revenue?.total || 1) * 100).toFixed(1)}% of total
          </p>
        </div>
      </div>

      <div className="pt-4 border-t border-metallic-lightGray">
        <div className="flex justify-between items-center">
          <span className="text-sm text-metallic-silver">Monthly Recurring Revenue (MRR)</span>
          <span className="text-lg font-bold text-metallic-white">
            ${(data?.revenue?.mrr || 0).toLocaleString()}
          </span>
        </div>
        
        <div className="flex justify-between items-center mt-2">
          <span className="text-sm text-metallic-silver">Annual Recurring Revenue (ARR)</span>
          <span className="text-lg font-bold text-metallic-white">
            ${(data?.revenue?.arr || 0).toLocaleString()}
          </span>
        </div>
      </div>
    </CardContent>
  </Card>
);

// Content Performance Metrics
export const ContentMetrics: React.FC<{ data: any }> = ({ data }) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <FileVideo className="h-5 w-5" />
        Content Performance
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center">
          <p className="text-2xl font-bold text-metallic-white">
            {(data?.content?.total || 0).toLocaleString()}
          </p>
          <p className="text-sm text-metallic-silver">Total Content</p>
        </div>
        
        <div className="text-center">
          <p className="text-2xl font-bold text-accent-500">
            {(data?.content?.views || 0).toLocaleString()}
          </p>
          <p className="text-sm text-metallic-silver">Total Views</p>
        </div>
        
        <div className="text-center">
          <p className="text-2xl font-bold text-status-success">
            {(data?.content?.downloads || 0).toLocaleString()}
          </p>
          <p className="text-sm text-metallic-silver">Downloads</p>
        </div>
        
        <div className="text-center">
          <p className="text-2xl font-bold text-status-info">
            {(data?.content?.avgRating || 0).toFixed(1)}
          </p>
          <p className="text-sm text-metallic-silver">Avg. Rating</p>
        </div>
      </div>

      <div className="space-y-3">
        {data?.content?.topCategories?.map((category: any, index: number) => (
          <div key={category.name} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Badge variant="outline">{category.name}</Badge>
              <span className="text-sm text-metallic-silver">
                {category.count} items
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-metallic-white">
                {category.views.toLocaleString()} views
              </span>
              <div className="w-16 h-2 bg-metallic-darkGray rounded">
                <div
                  className="h-2 bg-accent-500 rounded"
                  style={{
                    width: `${(category.views / (data?.content?.maxViews || 1)) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </CardContent>
  </Card>
);

// User Statistics
export const UserStatistics: React.FC<{ data: any }> = ({ data }) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <Users className="h-5 w-5" />
        User Statistics
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="text-center p-4 bg-metallic-darkGray rounded-lg">
          <UserCheck className="h-8 w-8 text-status-success mx-auto mb-2" />
          <p className="text-xl font-bold text-metallic-white">
            {(data?.users?.verified || 0).toLocaleString()}
          </p>
          <p className="text-sm text-metallic-silver">Verified Users</p>
        </div>
        
        <div className="text-center p-4 bg-metallic-darkGray rounded-lg">
          <Crown className="h-8 w-8 text-accent-500 mx-auto mb-2" />
          <p className="text-xl font-bold text-metallic-white">
            {(data?.users?.premium || 0).toLocaleString()}
          </p>
          <p className="text-sm text-metallic-silver">Premium Users</p>
        </div>
        
        <div className="text-center p-4 bg-metallic-darkGray rounded-lg">
          <Activity className="h-8 w-8 text-status-info mx-auto mb-2" />
          <p className="text-xl font-bold text-metallic-white">
            {(data?.users?.activeToday || 0).toLocaleString()}
          </p>
          <p className="text-sm text-metallic-silver">Active Today</p>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-metallic-silver">User Retention (30 days)</span>
            <span className="text-metallic-white">{data?.users?.retention30d || 0}%</span>
          </div>
          <ProgressChart
            value={data?.users?.retention30d || 0}
            max={100}
            color="#10B981"
          />
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-metallic-silver">Subscription Conversion</span>
            <span className="text-metallic-white">{data?.users?.conversionRate || 0}%</span>
          </div>
          <ProgressChart
            value={data?.users?.conversionRate || 0}
            max={100}
            color="#FFC107"
          />
        </div>
      </div>
    </CardContent>
  </Card>
);

// Goals and Targets
export const GoalsMetrics: React.FC<{ data: any }> = ({ data }) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <Target className="h-5 w-5" />
        Monthly Goals
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-4">
      {data?.goals?.map((goal: any, index: number) => (
        <div key={index} className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-metallic-white">{goal.name}</span>
            <div className="text-right">
              <span className="text-sm font-bold text-metallic-white">
                {goal.current.toLocaleString()} / {goal.target.toLocaleString()}
              </span>
              <span className="block text-xs text-metallic-silver">
                {((goal.current / goal.target) * 100).toFixed(1)}% complete
              </span>
            </div>
          </div>
          <ProgressChart
            value={goal.current}
            max={goal.target}
            color={goal.current >= goal.target ? '#10B981' : '#FFC107'}
            showValue={false}
          />
        </div>
      ))}
    </CardContent>
  </Card>
);

// Export all metrics components
export const AnalyticsMetrics = {
  KPIMetrics,
  EngagementMetrics,
  RevenueBreakdown,
  ContentMetrics,
  UserStatistics,
  GoalsMetrics,
  MetricItem,
};

export default AnalyticsMetrics;