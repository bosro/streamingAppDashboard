'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { Search, Filter, Eye, Package, DollarSign, Clock, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import { ordersApi } from '@/lib/api';
import { Loading } from '@/components/ui/loading';
import { toast } from 'react-hot-toast';
import { formatCurrency, formatDate } from '@/lib/utils';

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  currency: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  items: Array<{
    id: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    product: {
      id: string;
      name: string;
      isDigital: boolean;
    };
  }>;
}

const statusColors: Record<string, string> = {
  PENDING: 'bg-status-warning text-metallic-black',
  CONFIRMED: 'bg-status-info text-metallic-white',
  PROCESSING: 'bg-accent-600 text-metallic-black',
  SHIPPED: 'bg-blue-600 text-metallic-white',
  DELIVERED: 'bg-status-success text-metallic-white',
  CANCELLED: 'bg-status-error text-metallic-white',
  REFUNDED: 'bg-metallic-lightGray text-metallic-white',
};

const statusIcons: Record<string, React.ElementType> = {
  PENDING: Clock,
  CONFIRMED: CheckCircle,
  PROCESSING: Package,
  SHIPPED: Package,
  DELIVERED: CheckCircle,
  CANCELLED: Clock,
  REFUNDED: DollarSign,
};

export default function OrdersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['orders', searchQuery, selectedStatus],
    queryFn: () => ordersApi.getOrders({
      search: searchQuery || undefined,
      status: selectedStatus !== 'all' ? selectedStatus : undefined,
      page: 1,
      limit: 50,
    }),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ orderId, status }: { orderId: string; status: string }) =>
      ordersApi.updateOrderStatus(orderId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast.success('Order status updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update order status');
    },
  });

  const orders = data?.data?.orders || [];

  const handleStatusChange = (orderId: string, newStatus: string) => {
    updateStatusMutation.mutate({ orderId, status: newStatus });
  };

  const orderStats = React.useMemo(() => {
    const stats = {
      total: orders.length,
      pending: 0,
      processing: 0,
      completed: 0,
      totalRevenue: 0,
    };

    orders.forEach((order: Order) => {
      switch (order.status) {
        case 'PENDING':
          stats.pending++;
          break;
        case 'PROCESSING':
        case 'CONFIRMED':
          stats.processing++;
          break;
        case 'DELIVERED':
          stats.completed++;
          break;
      }
      
      if (['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'].includes(order.status)) {
        stats.totalRevenue += order.totalAmount;
      }
    });

    return stats;
  }, [orders]);

  const columns = [
    {
      header: 'Order #',
      accessorKey: 'orderNumber',
      cell: ({ row }: any) => {
        const order = row.original;
        return (
          <Link href={`/orders/${order.id}`} className="text-accent-500 hover:underline">
            #{order.orderNumber}
          </Link>
        );
      },
    },
    {
      header: 'Customer',
      accessorKey: 'user.name',
      cell: ({ row }: any) => {
        const order = row.original;
        return (
          <div>
            <div className="font-medium text-metallic-white">{order.user.name}</div>
            <div className="text-sm text-metallic-silver">{order.user.email}</div>
          </div>
        );
      },
    },
    {
      header: 'Items',
      accessorKey: 'items',
      cell: ({ row }: any) => {
        const order = row.original;
        const itemCount = order.items.length;
        const totalQuantity = order.items.reduce((sum: number, item: any) => sum + item.quantity, 0);
        return (
          <div className="text-sm">
            <div>{itemCount} product{itemCount !== 1 ? 's' : ''}</div>
            <div className="text-metallic-silver">{totalQuantity} total qty</div>
          </div>
        );
      },
    },
    {
      header: 'Total',
      accessorKey: 'totalAmount',
      cell: ({ row }: any) => {
        const order = row.original;
        return (
          <div className="font-medium text-accent-500">
            {formatCurrency(order.totalAmount, order.currency)}
          </div>
        );
      },
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }: any) => {
        const order = row.original;
        const StatusIcon = statusIcons[order.status] || Clock;
        return (
          <Badge className={statusColors[order.status] || 'bg-metallic-lightGray'}>
            <StatusIcon className="mr-1 h-3 w-3" />
            {order.status}
          </Badge>
        );
      },
    },
    {
      header: 'Date',
      accessorKey: 'createdAt',
      cell: ({ row }: any) => (
        <div className="text-sm text-metallic-silver">
          {formatDate(row.original.createdAt)}
        </div>
      ),
    },
    {
      header: 'Actions',
      id: 'actions',
      cell: ({ row }: any) => {
        const order = row.original;
        return (
          <div className="flex items-center space-x-2">
            <Link href={`/orders/${order.id}`}>
              <Button size="sm" variant="ghost">
                <Eye className="h-4 w-4" />
              </Button>
            </Link>
            
            <select
              value={order.status}
              onChange={(e) => handleStatusChange(order.id, e.target.value)}
              className="text-xs px-2 py-1 bg-metallic-darkGray border border-metallic-lightGray rounded text-metallic-white"
              disabled={updateStatusMutation.isPending}
            >
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="PROCESSING">Processing</option>
              <option value="SHIPPED">Shipped</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="REFUNDED">Refunded</option>
            </select>
          </div>
        );
      },
    },
  ];

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-status-error">Failed to load orders</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-metallic-white">Orders</h1>
        <p className="text-metallic-silver">Manage customer orders and fulfillment</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-metallic-silver">Total Orders</p>
                <p className="text-2xl font-bold text-metallic-white">
                  {orderStats.total}
                </p>
              </div>
              <Package className="h-8 w-8 text-accent-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-metallic-silver">Pending</p>
                <p className="text-2xl font-bold text-status-warning">
                  {orderStats.pending}
                </p>
              </div>
              <Clock className="h-8 w-8 text-status-warning" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-metallic-silver">Processing</p>
                <p className="text-2xl font-bold text-status-info">
                  {orderStats.processing}
                </p>
              </div>
              <Package className="h-8 w-8 text-status-info" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-metallic-silver">Revenue</p>
                <p className="text-2xl font-bold text-status-success">
                  {formatCurrency(orderStats.totalRevenue, 'USD')}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-status-success" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search orders..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>
            
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 bg-metallic-darkGray border border-metallic-lightGray rounded-md text-metallic-white focus:ring-2 focus:ring-accent-500"
            >
              <option value="all">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="PROCESSING">Processing</option>
              <option value="SHIPPED">Shipped</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="REFUNDED">Refunded</option>
            </select>
            
            <Button variant="outline">
              <Filter className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>Orders List</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Loading size="lg" />
          ) : (
            <DataTable
              columns={columns}
              data={orders}
              searchKey="orderNumber"
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}