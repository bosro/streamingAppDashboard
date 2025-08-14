'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { ProductForm } from '@/components/forms/product-form';
import { productsApi } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function CreateProductPage() {
  const router = useRouter();

  const createProductMutation = useMutation({
    mutationFn: productsApi.createProduct,
    onSuccess: (response) => {
      toast.success('Product created successfully');
      router.push(`/products/${response.data.product.id}`);
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create product');
    },
  });

  const handleSubmit = async (data: any) => {
    createProductMutation.mutate(data);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link href="/products">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        
        <div>
          <h1 className="text-3xl font-bold text-metallic-white">Create Product</h1>
          <p className="text-metallic-silver">Add a new product to your catalog</p>
        </div>
      </div>

      {/* Form */}
      <ProductForm
        onSubmit={handleSubmit}
        isLoading={createProductMutation.isPending}
      />
    </div>
  );
}