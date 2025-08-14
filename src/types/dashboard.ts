export interface DashboardStats {
    users: {
      total: number;
      newThisMonth: number;
      newThisWeek: number;
      subscriptionTiers: Array<{
        tier: string;
        count: number;
      }>;
    };
    subscriptions: {
      active: number;
    };
    revenue: {
      total: number;
      thisMonth: number;
    };
    orders: {
      total: number;
      thisMonth: number;
    };
    content: {
      total: number;
      downloads: number;
      top: Array<{
        id: string;
        title: string;
        category: string;
        viewCount: number;
        downloadCount: number;
      }>;
    };
  }
  
  export interface ChartData {
    name: string;
    value: number;
    [key: string]: any;
  }
  
  export interface RevenueChartData {
    month: string;
    revenue: number;
    subscriptions: number;
    orders: number;
  }
  
  export interface UserGrowthData {
    month: string;
    newUsers: number;
    totalUsers: number;
    premiumUsers: number;
  }
  
  export interface ContentPerformance {
    id: string;
    title: string;
    category: string;
    type: string;
    views: number;
    downloads: number;
    engagement: number;
    revenue: number;
    createdAt: string;
  }
  
  export interface ActivityLog {
    id: string;
    userId: string;
    userName: string;
    action: string;
    resource: string;
    resourceId?: string;
    details?: string;
    timestamp: string;
    ipAddress?: string;
    userAgent?: string;
  }
  
  export interface SystemMetrics {
    cpuUsage: number;
    memoryUsage: number;
    diskUsage: number;
    bandwidth: {
      incoming: number;
      outgoing: number;
    };
    requests: {
      total: number;
      successful: number;
      failed: number;
      avgResponseTime: number;
    };
  }
  
  export interface AlertNotification {
    id: string;
    type: 'info' | 'warning' | 'error' | 'success';
    title: string;
    message: string;
    timestamp: string;
    isRead: boolean;
    actionUrl?: string;
    actionText?: string;
  }