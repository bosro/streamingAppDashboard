'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import Image from 'next/image';
import { Plus, Search, Filter, Edit, Trash2, Package, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import { productsApi } from '@/lib/api';
import { Loading } from '@/components/ui/loading';
import { toast } from 'react-hot-toast';
import { formatCurrency } from '@/lib/utils';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  images: string[];
  stockQuantity: number;
  isDigital: boolean;
  inStock: boolean;
  isActive: boolean;
  createdAt: string;
}

export default function ProductsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['products', searchQuery, selectedCategory],
    queryFn: () => productsApi.getProducts({
      search: searchQuery || undefined,
      category: selectedCategory !== 'all' ? selectedCategory : undefined,
      page: 1,
      limit: 50,
    }),
  });

  const deleteProductMutation = useMutation({
    mutationFn: productsApi.deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete product');
    },
  });

  const products = data?.data?.products || [];

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      deleteProductMutation.mutate(id);
    }
  };

  const columns = [
    {
      header: 'Product',
      accessorKey: 'name',
      cell: ({ row }: any) => {
        const product = row.original;
        return (
          <div className="flex items-center space-x-3">
            <div className="relative h-12 w-12 rounded-md overflow-hidden bg-metallic-gray">
              {product.images?.[0] ? (
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <Package className="h-6 w-6 text-metallic-lightGray" />
                </div>
              )}
            </div>
            <div>
              <div className="font-medium text-metallic-white">{product.name}</div>
              <div className="text-sm text-metallic-silver truncate max-w-xs">
                {product.description}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Category',
      accessorKey: 'category',
      cell: ({ row }: any) => (
        <Badge variant="outline">{row.original.category}</Badge>
      ),
    },
    {
      header: 'Price',
      accessorKey: 'price',
      cell: ({ row }: any) => (
        <div className="font-medium text-accent-500">
          {formatCurrency(row.original.price, row.original.currency)}
        </div>
      ),
    },
    {
      header: 'Stock',
      accessorKey: 'stockQuantity',
      cell: ({ row }: any) => {
        const product = row.original;
        if (product.isDigital) {
          return <Badge variant="secondary">Digital</Badge>;
        }
        return (
          <div className={`font-medium ${product.stockQuantity < 10 ? 'text-status-warning' : 'text-status-success'}`}>
            {product.stockQuantity}
          </div>
        );
      },
    },
    {
      header: 'Status',
      accessorKey: 'isActive',
      cell: ({ row }: any) => {
        const product = row.original;
        return (
          <Badge variant={product.isActive ? 'success' : 'destructive'}>
            {product.isActive ? 'Active' : 'Inactive'}
          </Badge>
        );
      },
    },
    {
      header: 'Actions',
      id: 'actions',
      cell: ({ row }: any) => {
        const product = row.original;
        return (
          <div className="flex items-center space-x-2">
            <Link href={`/products/${product.id}`}>
              <Button size="sm" variant="ghost">
                <Edit className="h-4 w-4" />
              </Button>
            </Link>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleDeleteProduct(product.id)}
              disabled={deleteProductMutation.isPending}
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
        <p className="text-status-error">Failed to load products</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-metallic-white">Products</h1>
          <p className="text-metallic-silver">Manage your product catalog</p>
        </div>
        
        <Link href="/products/create">
          <Button className="w-full sm:w-auto">
            <Plus className="mr-2 h-4 w-4" />
            Add Product
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-metallic-silver">Total Products</p>
                <p className="text-2xl font-bold text-metallic-white">
                  {products.length}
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
                <p className="text-sm text-metallic-silver">Active Products</p>
                <p className="text-2xl font-bold text-metallic-white">
                  {products.filter((p: Product) => p.isActive).length}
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
                <p className="text-sm text-metallic-silver">Low Stock</p>
                <p className="text-2xl font-bold text-status-warning">
                  {products.filter((p: Product) => !p.isDigital && p.stockQuantity < 10).length}
                </p>
              </div>
              <Package className="h-8 w-8 text-status-warning" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-metallic-silver">Digital Products</p>
                <p className="text-2xl font-bold text-status-info">
                  {products.filter((p: Product) => p.isDigital).length}
                </p>
              </div>
              <Package className="h-8 w-8 text-status-info" />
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
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>
            
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 bg-metallic-darkGray border border-metallic-lightGray rounded-md text-metallic-white focus:ring-2 focus:ring-accent-500"
            >
              <option value="all">All Categories</option>
              <option value="apparel">Apparel</option>
              <option value="accessories">Accessories</option>
              <option value="digital">Digital</option>
              <option value="books">Books</option>
              <option value="wellness">Wellness</option>
            </select>
            
            <Button variant="outline">
              <Filter className="mr-2 h-4 w-4" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Products Table */}
      <Card>
        <CardHeader>
          <CardTitle>Products List</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Loading size="lg" />
          ) : (
            <DataTable
              columns={columns}
              data={products}
              searchKey="name"
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}