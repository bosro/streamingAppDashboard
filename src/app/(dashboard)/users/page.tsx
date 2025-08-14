'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { Search, Filter, Eye, Edit, Trash2, Users, UserCheck, UserX, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import { usersApi } from '@/lib/api';
import { Loading } from '@/components/ui/loading';
import { toast } from 'react-hot-toast';
import { formatDate } from '@/lib/utils';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  subscriptionTier: string;
  isEmailVerified: boolean;
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string;
  _count: {
    orders: number;
    downloads: number;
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

export default function UsersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTier, setSelectedTier] = useState('all');
  const [selectedRole, setSelectedRole] = useState('all');
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['users', searchQuery, selectedTier, selectedRole],
    queryFn: () => usersApi.getUsers({
      search: searchQuery || undefined,
      subscriptionTier: selectedTier !== 'all' ? selectedTier : undefined,
      role: selectedRole !== 'all' ? selectedRole : undefined,
      page: 1,
      limit: 50,
    }),
  });

  const deleteUserMutation = useMutation({
    mutationFn: usersApi.deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete user');
    },
  });

  const users = data?.data?.users || [];

  const handleDeleteUser = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      deleteUserMutation.mutate(id);
    }
  };

  const userStats = React.useMemo(() => {
    const stats = {
      total: users.length,
      active: 0,
      premium: 0,
      verified: 0,
    };

    users.forEach((user: User) => {
      if (user.isActive) stats.active++;
      if (user.subscriptionTier === 'PREMIUM') stats.premium++;
      if (user.isEmailVerified) stats.verified++;
    });

    return stats;
  }, [users]);

  const columns = [
    {
      header: 'User',
      accessorKey: 'name',
      cell: ({ row }: any) => {
        const user = row.original;
        return (
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-full bg-accent-500 flex items-center justify-center">
              <span className="text-metallic-black font-semibold text-sm">
                {user.name?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <div className="font-medium text-metallic-white">{user.name}</div>
              <div className="text-sm text-metallic-silver">{user.email}</div>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Role',
      accessorKey: 'role',
      cell: ({ row }: any) => {
        const user = row.original;
        const RoleIcon = user.role === 'ADMIN' || user.role === 'SUPER_ADMIN' ? Crown : Users;
        return (
          <Badge className={roleColors[user.role] || 'bg-metallic-lightGray'}>
            <RoleIcon className="mr-1 h-3 w-3" />
            {user.role}
          </Badge>
        );
      },
    },
    {
      header: 'Subscription',
      accessorKey: 'subscriptionTier',
      cell: ({ row }: any) => {
        const user = row.original;
        return (
          <Badge className={tierColors[user.subscriptionTier] || 'bg-metallic-lightGray'}>
            {user.subscriptionTier}
          </Badge>
        );
      },
    },
    {
      header: 'Status',
      accessorKey: 'isActive',
      cell: ({ row }: any) => {
        const user = row.original;
        return (
          <div className="flex items-center space-x-2">
            <Badge variant={user.isActive ? 'success' : 'destructive'}>
              {user.isActive ? 'Active' : 'Inactive'}
            </Badge>
            {user.isEmailVerified && (
              <Badge variant="outline" className="bg-status-success/20 text-status-success border-status-success">
                <UserCheck className="mr-1 h-3 w-3" />
                Verified
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      header: 'Activity',
      accessorKey: '_count',
      cell: ({ row }: any) => {
        const user = row.original;
        return (
          <div className="text-sm">
            <div>{user._count?.orders || 0} orders</div>
            <div className="text-metallic-silver">{user._count?.downloads || 0} downloads</div>
          </div>
        );
      },
    },
    {
      header: 'Joined',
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
        const user = row.original;
        return (
          <div className="flex items-center space-x-2">
            <Link href={`/users/${user.id}`}>
              <Button size="sm" variant="ghost">
                <Eye className="h-4 w-4" />
              </Button>
            </Link>
            <Button size="sm" variant="ghost">
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleDeleteUser(user.id)}
              disabled={deleteUserMutation.isPending || user.role === 'SUPER_ADMIN'}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
  ];

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-status-error">Failed to load users</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-metallic-white">Users</h1>
        <p className="text-metallic-silver">Manage platform users and their permissions</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-metallic-silver">Total Users</p>
                <p className="text-2xl font-bold text-metallic-white">
                  {userStats.total}
                </p>
              </div>
              <Users className="h-8 w-8 text-accent-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-metallic-silver">Active Users</p>
                <p className="text-2xl font-bold text-status-success">
                  {userStats.active}
                </p>
              </div>
              <UserCheck className="h-8 w-8 text-status-success" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-metallic-silver">Premium Users</p>
                <p className="text-2xl font-bold text-accent-500">
                  {userStats.premium}
                </p>
              </div>
              <Crown className="h-8 w-8 text-accent-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-metallic-silver">Verified</p>
                <p className="text-2xl font-bold text-status-info">
                  {userStats.verified}
                </p>
              </div>
              <UserCheck className="h-8 w-8 text-status-info" />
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
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>
            
            <select
              value={selectedTier}
              onChange={(e) => setSelectedTier(e.target.value)}
              className="px-3 py-2 bg-metallic-darkGray border border-metallic-lightGray rounded-md text-metallic-white focus:ring-2 focus:ring-accent-500"
            >
              <option value="all">All Tiers</option>
              <option value="FREE">Free</option>
              <option value="STANDARD">Standard</option>
              <option value="PREMIUM">Premium</option>
            </select>

            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="px-3 py-2 bg-metallic-darkGray border border-metallic-lightGray rounded-md text-metallic-white focus:ring-2 focus:ring-accent-500"
            >
              <option value="all">All Roles</option>
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
              <option value="SUPER_ADMIN">Super Admin</option>
            </select>
            
            <Button variant="outline">
              <Filter className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Users List</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Loading size="lg" />
          ) : (
            <DataTable
              columns={columns}
              data={users}
              searchKey="name"
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}