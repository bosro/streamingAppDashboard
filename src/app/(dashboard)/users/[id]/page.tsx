'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loading } from '@/components/ui/loading';
import { Modal, ModalHeader } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { usersApi, ordersApi, contentApi } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { formatDate, formatCurrency } from '@/lib/utils';
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Crown,
  Shield,
  Activity,
  ShoppingCart,
  Download,
  Eye,
  Edit,
  Ban,
  CheckCircle,
  AlertTriangle,
  DollarSign,
  Clock,
  FileVideo,
} from 'lucide-react';
import Link from 'next/link';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: 'USER' | 'ADMIN' | 'SUPER_ADMIN';
  subscriptionTier: 'FREE' | 'STANDARD' | 'PREMIUM';
  isEmailVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
  };
  preferences?: {
    notifications: boolean;
    newsletter: boolean;
    language: string;
  };
  stats: {
    totalOrders: number;
    totalSpent: number;
    contentViews: number;
    contentDownloads: number;
    averageOrderValue: number;
    lastOrderDate?: string;
  };
}

const tierColors: Record<string, string> = {
  FREE: 'bg-metallic-lightGray text-metallic-white',
  STANDARD: 'bg-status-info text-metallic-white',
  PREMIUM: 'bg-accent-600 text-metallic-black',
};

const roleColors: Record<string, string> = {
  USER: 'bg-metallic-lightGray text-metallic-white',
  ADMIN: 'bg-status-error text-metallic-white',
  SUPER_ADMIN: 'bg-purple-600 text-metallic-white',
};

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editData, setEditData] = useState<Partial<UserProfile>>({});

  const { data: user, isLoading, error } = useQuery({
    queryKey: ['user', params.id],
    queryFn: () => usersApi.getUserById(params.id as string),
  });

  const { data: userOrders } = useQuery({
    queryKey: ['user-orders', params.id],
    queryFn: () => ordersApi.getOrders({ userId: params.id as string, limit: 10 }),
  });

  const { data: userActivity } = useQuery({
    queryKey: ['user-activity', params.id],
    queryFn: () => contentApi.getUserActivity(params.id as string),
  });

  const updateUserMutation = useMutation({
    mutationFn: (data: Partial<UserProfile>) => usersApi.updateUser(params.id as string, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', params.id] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User updated successfully');
      setIsEditModalOpen(false);
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update user');
    },
  });

  const toggleUserStatusMutation = useMutation({
    mutationFn: (isActive: boolean) => usersApi.updateUser(params.id as string, { isActive }),
    onSuccess: (_, isActive) => {
      queryClient.invalidateQueries({ queryKey: ['user', params.id] });
      toast.success(`User ${isActive ? 'activated' : 'deactivated'} successfully`);
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update user status');
    },
  });

  const handleEditUser = () => {
    if (userData) {
      setEditData({
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        role: userData.role,
        subscriptionTier: userData.subscriptionTier,
      });
      setIsEditModalOpen(true);
    }
  };

  const handleSaveEdit = () => {
    updateUserMutation.mutate(editData);
  };

  const handleToggleStatus = () => {
    if (userData) {
      const newStatus = !userData.isActive;
      const action = newStatus ? 'activate' : 'deactivate';
      
      if (window.confirm(`Are you sure you want to ${action} this user?`)) {
        toggleUserStatusMutation.mutate(newStatus);
      }
    }
  };

  if (isLoading) return <Loading fullScreen />;
  if (error) return <div>Error loading user</div>;

  const userData: UserProfile = user?.data?.user;

  if (!userData) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-metallic-silver">User not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/users">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex items-center space-x-4">
            <div className="h-16 w-16 rounded-full bg-accent-500 flex items-center justify-center">
              {userData.avatar ? (
                <img
                  src={userData.avatar}
                  alt={userData.name}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <span className="text-metallic-black font-bold text-xl">
                  {userData.name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-metallic-white">{userData.name}</h1>
              <p className="text-metallic-silver">{userData.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge className={roleColors[userData.role]}>
                  {userData.role === 'SUPER_ADMIN' ? <Crown className="mr-1 h-3 w-3" /> : <User className="mr-1 h-3 w-3" />}
                  {userData.role.replace('_', ' ')}
                </Badge>
                <Badge className={tierColors[userData.subscriptionTier]}>
                  {userData.subscriptionTier}
                </Badge>
                {userData.isEmailVerified && (
                  <Badge variant="success">
                    <CheckCircle className="mr-1 h-3 w-3" />
                    Verified
                  </Badge>
                )}
                {!userData.isActive && (
                  <Badge variant="destructive">
                    <Ban className="mr-1 h-3 w-3" />
                    Inactive
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={handleEditUser}>
            <Edit className="mr-2 h-4 w-4" />
            Edit User
          </Button>
          <Button
            variant={userData.isActive ? "destructive" : "success"}
            onClick={handleToggleStatus}
            disabled={toggleUserStatusMutation.isPending}
          >
            {userData.isActive ? (
              <>
                <Ban className="mr-2 h-4 w-4" />
                Deactivate
              </>
            ) : (
              <>
                <CheckCircle className="mr-2 h-4 w-4" />
                Activate
              </>
            )}
          </Button>
        </div>
      </div>

      {/* User Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-metallic-silver">Total Orders</p>
                <p className="text-2xl font-bold text-metallic-white">
                  {userData.stats.totalOrders}
                </p>
              </div>
              <ShoppingCart className="h-8 w-8 text-accent-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-metallic-silver">Total Spent</p>
                <p className="text-2xl font-bold text-metallic-white">
                  {formatCurrency(userData.stats.totalSpent, 'USD')}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-status-success" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-metallic-silver">Content Views</p>
                <p className="text-2xl font-bold text-metallic-white">
                  {userData.stats.contentViews.toLocaleString()}
                </p>
              </div>
              <Eye className="h-8 w-8 text-status-info" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-metallic-silver">Downloads</p>
                <p className="text-2xl font-bold text-metallic-white">
                  {userData.stats.contentDownloads.toLocaleString()}
                </p>
              </div>
              <Download className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* User Details and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              User Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-metallic-silver">Email</p>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-metallic-lightGray" />
                  <span className="text-metallic-white">{userData.email}</span>
                </div>
              </div>

              {userData.phone && (
                <div>
                  <p className="text-sm text-metallic-silver">Phone</p>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-metallic-lightGray" />
                    <span className="text-metallic-white">{userData.phone}</span>
                  </div>
                </div>
              )}

              <div>
                <p className="text-sm text-metallic-silver">Joined</p>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-metallic-lightGray" />
                  <span className="text-metallic-white">
                    {formatDate(userData.createdAt, 'PPP')}
                  </span>
                </div>
              </div>

              {userData.lastLoginAt && (
                <div>
                  <p className="text-sm text-metallic-silver">Last Login</p>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-metallic-lightGray" />
                    <span className="text-metallic-white">
                      {formatDate(userData.lastLoginAt, 'PPP')}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {userData.address && (
              <div className="border-t border-metallic-lightGray pt-4">
                <p className="text-sm text-metallic-silver mb-2">Address</p>
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-metallic-lightGray mt-0.5" />
                  <div className="text-sm text-metallic-white">
                    {userData.address.street && <p>{userData.address.street}</p>}
                    <p>
                      {[userData.address.city, userData.address.state].filter(Boolean).join(', ')}
                      {userData.address.postalCode && ` ${userData.address.postalCode}`}
                    </p>
                    {userData.address.country && <p>{userData.address.country}</p>}
                  </div>
                </div>
              </div>
            )}

            <div className="border-t border-metallic-lightGray pt-4">
              <p className="text-sm text-metallic-silver mb-2">Account Status</p>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-metallic-white">Email Verified</span>
                  {userData.isEmailVerified ? (
                    <CheckCircle className="h-4 w-4 text-status-success" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-status-warning" />
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-metallic-white">Account Active</span>
                  {userData.isActive ? (
                    <CheckCircle className="h-4 w-4 text-status-success" />
                  ) : (
                    <Ban className="h-4 w-4 text-status-error" />
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Recent Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            {userOrders?.data?.orders?.length > 0 ? (
              <div className="space-y-3">
                {userOrders.data.orders.slice(0, 5).map((order: any) => (
                  <div key={order.id} className="flex items-center justify-between p-3 bg-metallic-darkGray rounded-lg">
                    <div>
                      <Link
                        href={`/orders/${order.id}`}
                        className="font-medium text-accent-500 hover:underline"
                      >
                        #{order.orderNumber}
                      </Link>
                      <p className="text-sm text-metallic-silver">
                        {formatDate(order.createdAt, 'PP')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-metallic-white">
                        {formatCurrency(order.totalAmount, order.currency)}
                      </p>
                      <Badge variant={order.status === 'DELIVERED' ? 'success' : 'secondary'} className="text-xs">
                        {order.status}
                      </Badge>
                    </div>
                  </div>
                ))}
                
                {userOrders.data.orders.length > 5 && (
                  <Link href={`/orders?userId=${userData.id}`}>
                    <Button variant="outline" size="sm" className="w-full">
                      View All Orders
                    </Button>
                  </Link>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <ShoppingCart className="h-12 w-12 text-metallic-lightGray mx-auto mb-4" />
                <p className="text-metallic-silver">No orders found</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Edit User Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit User"
        size="lg"
      >
        <div className="space-y-4">
          <Input
            label="Name"
            value={editData.name || ''}
            onChange={(e) => setEditData({ ...editData, name: e.target.value })}
          />
          
          <Input
            label="Email"
            type="email"
            value={editData.email || ''}
            onChange={(e) => setEditData({ ...editData, email: e.target.value })}
          />
          
          <Input
            label="Phone"
            value={editData.phone || ''}
            onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
          />
          
          <div>
            <label className="block text-sm font-medium text-metallic-silver mb-2">
              Role
            </label>
            <select
              value={editData.role || userData.role}
              onChange={(e) => setEditData({ ...editData, role: e.target.value as any })}
              className="w-full px-3 py-2 bg-metallic-darkGray border border-metallic-lightGray rounded-md text-metallic-white focus:ring-2 focus:ring-accent-500"
            >
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
              <option value="SUPER_ADMIN">Super Admin</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-metallic-silver mb-2">
              Subscription Tier
            </label>
            <select
              value={editData.subscriptionTier || userData.subscriptionTier}
              onChange={(e) => setEditData({ ...editData, subscriptionTier: e.target.value as any })}
              className="w-full px-3 py-2 bg-metallic-darkGray border border-metallic-lightGray rounded-md text-metallic-white focus:ring-2 focus:ring-accent-500"
            >
              <option value="FREE">Free</option>
              <option value="STANDARD">Standard</option>
              <option value="PREMIUM">Premium</option>
            </select>
          </div>
          
          <div className="flex justify-end space-x-2 pt-4">
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSaveEdit}
              loading={updateUserMutation.isPending}
              loadingText="Saving..."
            >
              Save Changes
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}