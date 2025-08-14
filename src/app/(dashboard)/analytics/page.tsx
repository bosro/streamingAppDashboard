import React from 'react';
import { Metadata } from 'next';
import { DashboardStats } from '@/components/analytics/dashboard-stats';
import { RevenueChart } from '@/components/analytics/revenue-charts';
// import { UserGrowthChart } from '@/components/analytics/user-growth-chart';
// import { TopContent } from '@/components/analytics/top-content';
// import { RecentActivity } from '@/components/analytics/recent-activity';

export const metadata: Metadata = {
  title: 'Analytics Dashboard | MyStreaming Admin',
  description: 'Comprehensive analytics and insights for MyStreaming platform',
};

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-3xl font-bold text-metallic-white">Analytics Dashboard</h1>
        <p className="mt-2 text-metallic-silver">
          Get insights into your platform's performance and user engagement.
        </p>
      </div>

      {/* Stats cards */}
      <DashboardStats />

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart />
        {/* <UserGrowthChart /> */}
      </div>

      {/* Content and activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* <TopContent />
        <RecentActivity /> */}
      </div>
    </div>
  );
}