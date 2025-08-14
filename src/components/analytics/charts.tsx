'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  CustomLineChart,
  CustomAreaChart,
  CustomBarChart,
  CustomPieChart,
} from '@/components/ui/chart';

// Revenue Chart Data
const revenueData = [
  { name: 'Jan', revenue: 4000, subscriptions: 2400, orders: 1200 },
  { name: 'Feb', revenue: 3000, subscriptions: 1398, orders: 2100 },
  { name: 'Mar', revenue: 2000, subscriptions: 9800, orders: 1800 },
  { name: 'Apr', revenue: 2780, subscriptions: 3908, orders: 2400 },
  { name: 'May', revenue: 1890, subscriptions: 4800, orders: 1300 },
  { name: 'Jun', revenue: 2390, subscriptions: 3800, orders: 2100 },
  { name: 'Jul', revenue: 3490, subscriptions: 4300, orders: 2900 },
  { name: 'Aug', revenue: 4200, subscriptions: 5200, orders: 3200 },
  { name: 'Sep', revenue: 3800, subscriptions: 4900, orders: 2800 },
  { name: 'Oct', revenue: 4500, subscriptions: 5800, orders: 3500 },
  { name: 'Nov', revenue: 5200, subscriptions: 6200, orders: 4100 },
  { name: 'Dec', revenue: 5800, subscriptions: 6800, orders: 4600 },
];

// User Growth Data
const userGrowthData = [
  { name: 'Jan', newUsers: 120, totalUsers: 1200, premiumUsers: 240 },
  { name: 'Feb', newUsers: 98, totalUsers: 1298, premiumUsers: 285 },
  { name: 'Mar', newUsers: 156, totalUsers: 1454, premiumUsers: 342 },
  { name: 'Apr', newUsers: 189, totalUsers: 1643, premiumUsers: 398 },
  { name: 'May', newUsers: 142, totalUsers: 1785, premiumUsers: 445 },
  { name: 'Jun', newUsers: 167, totalUsers: 1952, premiumUsers: 512 },
  { name: 'Jul', newUsers: 201, totalUsers: 2153, premiumUsers: 589 },
  { name: 'Aug', newUsers: 234, totalUsers: 2387, premiumUsers: 667 },
  { name: 'Sep', newUsers: 198, totalUsers: 2585, premiumUsers: 734 },
  { name: 'Oct', newUsers: 223, totalUsers: 2808, premiumUsers: 812 },
  { name: 'Nov', newUsers: 267, totalUsers: 3075, premiumUsers: 891 },
  { name: 'Dec', newUsers: 289, totalUsers: 3364, premiumUsers: 978 },
];

// Content Performance Data
const contentPerformanceData = [
  { name: 'Videos', views: 45000, downloads: 3200, engagement: 85 },
  { name: 'Audiobooks', views: 28000, downloads: 4100, engagement: 92 },
  { name: 'Shorts', views: 67000, downloads: 1200, engagement: 78 },
  { name: 'MindGasm', views: 23000, downloads: 2800, engagement: 95 },
];

// Subscription Distribution Data
const subscriptionData = [
  { name: 'Free', value: 2156, color: '#6B7280' },
  { name: 'Standard', value: 892, color: '#3B82F6' },
  { name: 'Premium', value: 978, color: '#FFC107' },
];

// Device Usage Data
const deviceData = [
  { name: 'Mobile', value: 68, color: '#10B981' },
  { name: 'Desktop', value: 24, color: '#FFC107' },
  { name: 'Tablet', value: 8, color: '#EF4444' },
];

// Traffic Sources Data
const trafficData = [
  { name: 'Organic Search', users: 2400, sessions: 4200 },
  { name: 'Direct', users: 1800, sessions: 3100 },
  { name: 'Social Media', users: 1200, sessions: 2100 },
  { name: 'Email', users: 800, sessions: 1400 },
  { name: 'Referral', users: 600, sessions: 1100 },
  { name: 'Paid Search', users: 400, sessions: 700 },
];

export const RevenueChart: React.FC = () => (
  <CustomLineChart
    title="Revenue Overview"
    data={revenueData}
    height={400}
    lines={[
      { dataKey: 'revenue', color: '#FFC107', name: 'Total Revenue', strokeWidth: 3 },
      { dataKey: 'subscriptions', color: '#10B981', name: 'Subscriptions', strokeWidth: 2 },
      { dataKey: 'orders', color: '#3B82F6', name: 'Orders', strokeWidth: 2 },
    ]}
    className="lg:col-span-2"
  />
);

export const UserGrowthChart: React.FC = () => (
  <CustomAreaChart
    title="User Growth"
    data={userGrowthData}
    height={400}
    areas={[
      { dataKey: 'totalUsers', color: '#3B82F6', name: 'Total Users' },
      { dataKey: 'premiumUsers', color: '#FFC107', name: 'Premium Users' },
    ]}
  />
);

export const ContentPerformanceChart: React.FC = () => (
  <CustomBarChart
    title="Content Performance"
    data={contentPerformanceData}
    height={350}
    bars={[
      { dataKey: 'views', color: '#3B82F6', name: 'Views' },
      { dataKey: 'downloads', color: '#10B981', name: 'Downloads' },
    ]}
    layout="vertical"
  />
);

export const SubscriptionDistributionChart: React.FC = () => (
  <CustomPieChart
    title="Subscription Distribution"
    data={subscriptionData}
    dataKey="value"
    nameKey="name"
    colors={['#6B7280', '#3B82F6', '#FFC107']}
    height={350}
    innerRadius={60}
    showLabels={true}
  />
);

export const DeviceUsageChart: React.FC = () => (
  <CustomPieChart
    title="Device Usage"
    data={deviceData}
    dataKey="value"
    nameKey="name"
    colors={['#10B981', '#FFC107', '#EF4444']}
    height={300}
    innerRadius={40}
  />
);

export const TrafficSourcesChart: React.FC = () => (
  <CustomBarChart
    title="Traffic Sources"
    data={trafficData}
    height={350}
    bars={[
      { dataKey: 'users', color: '#FFC107', name: 'Users' },
      { dataKey: 'sessions', color: '#3B82F6', name: 'Sessions' },
    ]}
    layout="vertical"
  />
);

// Engagement Metrics Chart
const engagementData = [
  { name: 'Mon', pageViews: 2400, uniqueVisitors: 1800, bounceRate: 32 },
  { name: 'Tue', pageViews: 2600, uniqueVisitors: 1900, bounceRate: 28 },
  { name: 'Wed', pageViews: 2200, uniqueVisitors: 1600, bounceRate: 35 },
  { name: 'Thu', pageViews: 2800, uniqueVisitors: 2100, bounceRate: 25 },
  { name: 'Fri', pageViews: 3200, uniqueVisitors: 2400, bounceRate: 22 },
  { name: 'Sat', pageViews: 2900, uniqueVisitors: 2200, bounceRate: 29 },
  { name: 'Sun', pageViews: 2500, uniqueVisitors: 1900, bounceRate: 31 },
];

export const EngagementChart: React.FC = () => (
  <CustomLineChart
    title="Weekly Engagement Metrics"
    data={engagementData}
    height={350}
    lines={[
      { dataKey: 'pageViews', color: '#3B82F6', name: 'Page Views' },
      { dataKey: 'uniqueVisitors', color: '#10B981', name: 'Unique Visitors' },
    ]}
  />
);

// Conversion Funnel Chart
const conversionData = [
  { name: 'Visitors', value: 10000, color: '#6B7280' },
  { name: 'Sign-ups', value: 3000, color: '#3B82F6' },
  { name: 'Trial Users', value: 1200, color: '#10B981' },
  { name: 'Paid Users', value: 480, color: '#FFC107' },
];

export const ConversionFunnelChart: React.FC = () => (
  <Card>
    <CardHeader>
      <CardTitle>Conversion Funnel</CardTitle>
    </CardHeader>
    <CardContent>
      <div className="space-y-4">
        {conversionData.map((stage, index) => {
          const percentage = index === 0 ? 100 : (stage.value / conversionData[0].value) * 100;
          const conversionRate = index === 0 ? 100 : (stage.value / conversionData[index - 1].value) * 100;
          
          return (
            <div key={stage.name} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-metallic-white">{stage.name}</span>
                <div className="text-right">
                  <div className="text-sm font-bold text-metallic-white">
                    {stage.value.toLocaleString()}
                  </div>
                  <div className="text-xs text-metallic-silver">
                    {index > 0 && `${conversionRate.toFixed(1)}% conversion`}
                  </div>
                </div>
              </div>
              <div className="w-full bg-metallic-darkGray rounded-full h-6 relative overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500 flex items-center justify-center"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: stage.color,
                  }}
                >
                  <span className="text-xs font-medium text-metallic-white">
                    {percentage.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </CardContent>
  </Card>
);

// Sales Performance Chart
const salesData = [
  { name: 'Q1 2023', target: 50000, actual: 48500, growth: 12 },
  { name: 'Q2 2023', target: 55000, actual: 58200, growth: 18 },
  { name: 'Q3 2023', target: 60000, actual: 59800, growth: 15 },
  { name: 'Q4 2023', target: 65000, actual: 67200, growth: 22 },
  { name: 'Q1 2024', target: 70000, actual: 71500, growth: 25 },
];

export const SalesPerformanceChart: React.FC = () => (
  <CustomBarChart
    title="Quarterly Sales Performance"
    data={salesData}
    height={350}
    bars={[
      { dataKey: 'target', color: '#6B7280', name: 'Target' },
      { dataKey: 'actual', color: '#FFC107', name: 'Actual' },
    ]}
  />
);

// Real-time Activity Chart
export const RealTimeActivityChart: React.FC<{ data: any[] }> = ({ data }) => (
  <CustomAreaChart
    title="Real-time Activity (Last 24h)"
    data={data}
    height={300}
    areas={[
      { dataKey: 'activeUsers', color: '#10B981', name: 'Active Users' },
    ]}
    showGrid={false}
  />
);

// Export all charts
export const AnalyticsCharts = {
  RevenueChart,
  UserGrowthChart,
  ContentPerformanceChart,
  SubscriptionDistributionChart,
  DeviceUsageChart,
  TrafficSourcesChart,
  EngagementChart,
  ConversionFunnelChart,
  SalesPerformanceChart,
  RealTimeActivityChart,
};

export default AnalyticsCharts;