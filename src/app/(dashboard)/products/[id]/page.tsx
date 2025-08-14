'use client';

import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { ProductForm } from '@/components/forms/product-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loading } from '@/components/ui/loading';
import { productsApi } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Edit, Trash2, Package } from 'lucide-react';
import Link from 'next/link';
import { formatCurrency } from '@/lib/utils';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = React.useState(false);

  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', params.id],
    queryFn: () => productsApi.getProductById(params.id as string),
  });

  const updateProductMutation = useMutation({
    mutationFn: (data: any) => productsApi.updateProduct(params.id as string, data),
    onSuccess: () => {
      toast.success('Product updated successfully');
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setIsEditing(false);
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update product');
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: () => productsApi.deleteProduct(params.id as string),
    onSuccess: () => {
      toast.success('Product deleted successfully');
      router.push('/products');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete product');
    },
  });

  const handleUpdate = (data: any) => {
    updateProductMutation.mutate(data);
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      deleteProductMutation.mutate();
    }
  };

  if (isLoading) return <Loading fullScreen />;
  if (error) return <div>Error loading product</div>;

  const productData = product?.data?.product;

  if (isEditing) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="icon" onClick={() => setIsEditing(false)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-metallic-white">Edit Product</h1>
            <p className="text-metallic-silver">Update product information</p>
          </div>
        </div>

        <ProductForm
          initialData={productData}
          onSubmit={handleUpdate}
          isLoading={updateProductMutation.isPending}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/products">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-metallic-white">{productData?.name}</h1>
            <p className="text-metallic-silver">Product Details</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={() => setIsEditing(true)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      {/* Product Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Product Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-metallic-silver">Name</label>
              <p className="text-metallic-white font-medium">{productData?.name}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-metallic-silver">Description</label>
              <p className="text-metallic-white">{productData?.description}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-metallic-silver">Price</label>
                <p className="text-2xl font-bold text-accent-500">
                  {formatCurrency(productData?.price || 0, productData?.currency)}
                </p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-metallic-silver">Category</label>
                <div className="mt-1">
                  <Badge variant="outline">{productData?.category}</Badge>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              {productData?.isActive && <Badge variant="success">Active</Badge>}
              {productData?.isDigital && <Badge variant="info">Digital</Badge>}
              {!productData?.inStock && <Badge variant="warning">Out of Stock</Badge>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Inventory & Shipping</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!productData?.isDigital && (
              <>
                <div>
                  <label className="text-sm font-medium text-metallic-silver">Stock Quantity</label>
                  <p className="text-2xl font-bold text-metallic-white">{productData?.stockQuantity || 0}</p>
                </div>
                
                {productData?.weight && (
                  <div>
                    <label className="text-sm font-medium text-metallic-silver">Weight</label>
                    <p className="text-metallic-white">{productData.weight} kg</p>
                  </div>
                )}
                
                {productData?.dimensions && (
                  <div>
                    <label className="text-sm font-medium text-metallic-silver">Dimensions</label>
                    <p className="text-metallic-white">
                      {productData.dimensions.length} × {productData.dimensions.width} × {productData.dimensions.height} cm
                    </p>
                  </div>
                )}
              </>
            )}
            
            {productData?.isDigital && (
              <div>
                <Badge variant="info" className="text-lg p-2">
                  <Package className="mr-2 h-4 w-4" />
                  Digital Product - No Shipping Required
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Product Images */}
      {productData?.images && productData.images.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Product Images</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {productData.images.map((image: string, index: number) => (
                <img
                  key={index}
                  src={image}
                  alt={`${productData.name} image ${index + 1}`}
                  className="w-full h-32 object-cover rounded-lg border border-metallic-lightGray"
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}