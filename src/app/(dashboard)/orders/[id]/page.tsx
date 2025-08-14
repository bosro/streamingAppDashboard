'use client';

import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loading } from '@/components/ui/loading';
import { ordersApi } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  ArrowLeft,
  Package,
  User,
  MapPin,
  CreditCard,
  Truck,
  CheckCircle,
  Clock,
  X,
  RefreshCw,
  Download,
  Mail,
  Phone,
  Edit,
} from 'lucide-react';
import Link from 'next/link';

interface OrderItem {
  id: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  customizations?: any;
  product: {
    id: string;
    name: string;
    images: string[];
    isDigital: boolean;
  };
}

interface OrderAddress {
  fullName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  currency: string;
  shippingCost: number;
  taxAmount: number;
  discountAmount?: number;
  couponCode?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  shippingAddress?: OrderAddress;
  billingAddress?: OrderAddress;
  user: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  };
  items: OrderItem[];
  tracking?: {
    carrier: string;
    trackingNumber: string;
    estimatedDelivery?: string;
  };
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
  SHIPPED: Truck,
  DELIVERED: CheckCircle,
  CANCELLED: X,
  REFUNDED: RefreshCw,
};

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: order, isLoading, error } = useQuery({
    queryKey: ['order', params.id],
    queryFn: () => ordersApi.getOrderById(params.id as string),
  });

  const updateStatusMutation = useMutation({
    mutationFn: (status: string) => ordersApi.updateOrderStatus(params.id as string, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', params.id] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast.success('Order status updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update order status');
    },
  });

  const handleStatusChange = (newStatus: string) => {
    if (window.confirm(`Are you sure you want to change the order status to ${newStatus}?`)) {
      updateStatusMutation.mutate(newStatus);
    }
  };

  const sendOrderEmail = async (type: 'confirmation' | 'shipping' | 'delivery') => {
    try {
      // This would call your email API
      toast.success(`${type} email sent successfully`);
    } catch (error) {
      toast.error(`Failed to send ${type} email`);
    }
  };

  if (isLoading) return <Loading fullScreen />;
  if (error) return <div>Error loading order</div>;

  const orderData: Order = order?.data?.order;

  if (!orderData) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-metallic-silver">Order not found</p>
      </div>
    );
  }

  const StatusIcon = statusIcons[orderData.status] || Clock;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/orders">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-metallic-white">
              Order #{orderData.orderNumber}
            </h1>
            <p className="text-metallic-silver">
              Created on {formatDate(orderData.createdAt, 'PPP')}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Badge className={statusColors[orderData.status] || 'bg-metallic-lightGray'}>
            <StatusIcon className="mr-1 h-3 w-3" />
            {orderData.status}
          </Badge>
        </div>
      </div>

      {/* Order Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Summary */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Order Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Items */}
            <div className="space-y-4">
              {orderData.items.map((item) => (
                <div key={item.id} className="flex items-center space-x-4 p-4 bg-metallic-darkGray rounded-lg">
                  <div className="h-16 w-16 bg-metallic-gray rounded-lg flex items-center justify-center">
                    {item.product.images?.[0] ? (
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="h-full w-full object-cover rounded-lg"
                      />
                    ) : (
                      <Package className="h-6 w-6 text-metallic-lightGray" />
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <h4 className="font-medium text-metallic-white">{item.product.name}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm text-metallic-silver">
                        Qty: {item.quantity}
                      </span>
                      {item.product.isDigital && (
                        <Badge variant="info" className="text-xs">Digital</Badge>
                      )}
                    </div>
                    {item.customizations && Object.keys(item.customizations).length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs text-metallic-silver">Customizations:</p>
                        {Object.entries(item.customizations).map(([key, value]) => (
                          <span key={key} className="text-xs text-metallic-lightGray mr-2">
                            {key}: {value as string}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <div className="text-right">
                    <p className="font-medium text-metallic-white">
                      {formatCurrency(item.totalPrice, orderData.currency)}
                    </p>
                    <p className="text-sm text-metallic-silver">
                      {formatCurrency(item.unitPrice, orderData.currency)} each
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Totals */}
            <div className="border-t border-metallic-lightGray pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-metallic-silver">Subtotal</span>
                <span className="text-metallic-white">
                  {formatCurrency(
                    orderData.totalAmount - orderData.shippingCost - orderData.taxAmount + (orderData.discountAmount || 0),
                    orderData.currency
                  )}
                </span>
              </div>
              
              {orderData.discountAmount && orderData.discountAmount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-metallic-silver">
                    Discount {orderData.couponCode && `(${orderData.couponCode})`}
                  </span>
                  <span className="text-status-success">
                    -{formatCurrency(orderData.discountAmount, orderData.currency)}
                  </span>
                </div>
              )}
              
              <div className="flex justify-between text-sm">
                <span className="text-metallic-silver">Shipping</span>
                <span className="text-metallic-white">
                  {formatCurrency(orderData.shippingCost, orderData.currency)}
                </span>
              </div>
              
              <div className="flex justify-between text-sm">
                <span className="text-metallic-silver">Tax</span>
                <span className="text-metallic-white">
                  {formatCurrency(orderData.taxAmount, orderData.currency)}
                </span>
              </div>
              
              <div className="flex justify-between text-lg font-bold border-t border-metallic-lightGray pt-2">
                <span className="text-metallic-white">Total</span>
                <span className="text-accent-500">
                  {formatCurrency(orderData.totalAmount, orderData.currency)}
                </span>
              </div>
            </div>

            {orderData.notes && (
              <div className="border-t border-metallic-lightGray pt-4">
                <h4 className="font-medium text-metallic-white mb-2">Order Notes</h4>
                <p className="text-sm text-metallic-silver">{orderData.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Status and Actions */}
        <div className="space-y-6">
          {/* Status Management */}
          <Card>
            <CardHeader>
              <CardTitle>Order Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-metallic-silver">
                  Update Status
                </label>
                <select
                  value={orderData.status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  disabled={updateStatusMutation.isPending}
                  className="w-full px-3 py-2 bg-metallic-darkGray border border-metallic-lightGray rounded-md text-metallic-white focus:ring-2 focus:ring-accent-500"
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

              <div className="space-y-2">
                <p className="text-sm font-medium text-metallic-silver">Quick Actions</p>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => sendOrderEmail('confirmation')}
                  >
                    <Mail className="mr-2 h-4 w-4" />
                    Send Confirmation
                  </Button>
                  
                  {orderData.status === 'SHIPPED' && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => sendOrderEmail('shipping')}
                    >
                      <Truck className="mr-2 h-4 w-4" />
                      Send Tracking Info
                    </Button>
                  )}
                  
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download Invoice
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tracking Information */}
          {orderData.tracking && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="h-5 w-5" />
                  Shipping Info
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div>
                  <p className="text-sm text-metallic-silver">Carrier</p>
                  <p className="font-medium text-metallic-white">{orderData.tracking.carrier}</p>
                </div>
                <div>
                  <p className="text-sm text-metallic-silver">Tracking Number</p>
                  <p className="font-medium text-metallic-white">{orderData.tracking.trackingNumber}</p>
                </div>
                {orderData.tracking.estimatedDelivery && (
                  <div>
                    <p className="text-sm text-metallic-silver">Estimated Delivery</p>
                    <p className="font-medium text-metallic-white">
                      {formatDate(orderData.tracking.estimatedDelivery, 'PPP')}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Customer and Shipping Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Customer Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Customer Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 rounded-full bg-accent-500 flex items-center justify-center">
                <span className="text-metallic-black font-semibold text-sm">
                  {orderData.user.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <p className="font-medium text-metallic-white">{orderData.user.name}</p>
                <p className="text-sm text-metallic-silver">{orderData.user.email}</p>
                {orderData.user.phone && (
                  <p className="text-sm text-metallic-silver">{orderData.user.phone}</p>
                )}
              </div>
            </div>

            <div className="flex space-x-2">
              <Button size="sm" variant="outline" asChild>
                <Link href={`/users/${orderData.user.id}`}>
                  <User className="mr-2 h-4 w-4" />
                  View Profile
                </Link>
              </Button>
              <Button size="sm" variant="outline">
                <Mail className="mr-2 h-4 w-4" />
                Send Email
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Shipping Address */}
        {orderData.shippingAddress && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Shipping Address
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1 text-sm">
                <p className="font-medium text-metallic-white">
                  {orderData.shippingAddress.fullName}
                </p>
                <p className="text-metallic-silver">{orderData.shippingAddress.addressLine1}</p>
                {orderData.shippingAddress.addressLine2 && (
                  <p className="text-metallic-silver">{orderData.shippingAddress.addressLine2}</p>
                )}
                <p className="text-metallic-silver">
                  {orderData.shippingAddress.city}, {orderData.shippingAddress.state} {orderData.shippingAddress.postalCode}
                </p>
                <p className="text-metallic-silver">{orderData.shippingAddress.country}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Billing Address */}
        {orderData.billingAddress && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Billing Address
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1 text-sm">
                <p className="font-medium text-metallic-white">
                  {orderData.billingAddress.fullName}
                </p>
                <p className="text-metallic-silver">{orderData.billingAddress.addressLine1}</p>
                {orderData.billingAddress.addressLine2 && (
                  <p className="text-metallic-silver">{orderData.billingAddress.addressLine2}</p>
                )}
                <p className="text-metallic-silver">
                  {orderData.billingAddress.city}, {orderData.billingAddress.state} {orderData.billingAddress.postalCode}
                </p>
                <p className="text-metallic-silver">{orderData.billingAddress.country}</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}