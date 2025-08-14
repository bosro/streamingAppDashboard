'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { dashboardApi } from '@/lib/api';
import { Loading } from '@/components/ui/loading';

export const RevenueChart: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['revenue-chart'],
    queryFn: () => dashboardApi.getAnalytics(),
  });

  // Mock data for demonstration
  const mockData = [
    { month: 'Jan', revenue: 4000, subscriptions: 2400 },
    { month: 'Feb', revenue: 3000, subscriptions: 1398 },
    { month: 'Mar', revenue: 2000, subscriptions: 9800 },
    { month: 'Apr', revenue: 2780, subscriptions: 3908 },
    { month: 'May', revenue: 1890, subscriptions: 4800 },
    { month: 'Jun', revenue: 2390, subscriptions: 3800 },
    { month: 'Jul', revenue: 3490, subscriptions: 4300 },
  ];

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Revenue Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <Loading size="lg" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-metallic-white">Revenue Overview</CardTitle>
        <CardDescription className="text-metallic-silver">
          Monthly revenue and subscription trends
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mockData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
              <XAxis 
                dataKey="month" 
                stroke="#C0C0C0"
                fontSize={12}
              />
              <YAxis 
                stroke="#C0C0C0"
                fontSize={12}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1A1A1A',
                  border: '1px solid #404040',
                  borderRadius: '8px',
                  color: '#FFFFFF',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#FFC107"
                strokeWidth={3}
                dot={{ fill: '#FFC107', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="subscriptions"
                stroke="#10B981"
                strokeWidth={3}
                dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};