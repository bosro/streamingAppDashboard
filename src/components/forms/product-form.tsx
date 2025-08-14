'use client';

import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FileUpload } from '@/components/ui/file-upload';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Plus, X, Package, DollarSign, Image as ImageIcon } from 'lucide-react';
import { toast } from 'react-hot-toast';

const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.number().min(0.01, 'Price must be greater than 0'),
  currency: z.string().default('USD'),
  category: z.string().min(1, 'Category is required'),
  images: z.array(z.object({ id: z.string(), value: z.string().url() })).default([]),
  stockQuantity: z.number().min(0, 'Stock quantity cannot be negative'),
  isDigital: z.boolean().default(false),
  weight: z.number().optional(),
  dimensions: z.object({
    length: z.number().optional(),
    width: z.number().optional(),
    height: z.number().optional(),
  }).optional(),
  tags: z.array(z.object({ id: z.string(), value: z.string() })).default([]),
  isActive: z.boolean().default(true),
});

type ProductFormData = z.infer<typeof productSchema>;

interface ProductFormProps {
  initialData?: Partial<ProductFormData>;
  onSubmit: (data: ProductFormData) => void;
  isLoading?: boolean;
}

export const ProductForm: React.FC<ProductFormProps> = ({
  initialData,
  onSubmit,
  isLoading = false,
}) => {
  const [newTag, setNewTag] = useState('');
  const [uploadingImages, setUploadingImages] = useState(false);

  const form = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      description: '',
      price: 0,
      currency: 'USD',
      category: '',
      images: [],
      stockQuantity: 0,
      isDigital: false,
      tags: [],
      isActive: true,
      ...initialData,
    },
  });
  
  const { fields: imageFields, append: appendImage, remove: removeImage } = useFieldArray<ProductFormData, 'images', never>({
    control: form.control,
    name: 'images',
  });
  
  const { fields: tagFields, append: appendTag, remove: removeTag } = useFieldArray<ProductFormData, 'tags', never>({
    control: form.control,
    name: 'tags',
  });

  

  const isDigital = form.watch('isDigital');

  const handleImageUpload = async (files: File[]) => {
    setUploadingImages(true);
    try {
      for (const file of files) {
        const mockUrl = URL.createObjectURL(file);
        appendImage({ id: crypto.randomUUID(), value: mockUrl }); // Use crypto.randomUUID for unique IDs
      }
      toast.success('Images uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload images');
    } finally {
      setUploadingImages(false);
    }
  };
  
  const handleAddTag = () => {
    if (newTag.trim() && !tagFields.find(tag => tag.value === newTag.trim())) {
      appendTag({ id: crypto.randomUUID(), value: newTag.trim() });
      setNewTag('');
    }
  };

  const handleSubmit = (data: ProductFormData) => {
    onSubmit(data);
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Basic Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Product Name"
              {...form.register('name')}
              error={form.formState.errors.name?.message}
              placeholder="Enter product name"
            />
            
            <Input
              label="Category"
              {...form.register('category')}
              error={form.formState.errors.category?.message}
              placeholder="e.g., apparel, accessories"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-metallic-silver mb-2">
              Description
            </label>
            <textarea
              {...form.register('description')}
              rows={4}
              className="w-full px-3 py-2 border border-metallic-lightGray bg-metallic-darkGray rounded-md text-metallic-white placeholder-metallic-lightGray focus:ring-2 focus:ring-accent-500 focus:border-accent-500"
              placeholder="Describe your product..."
            />
            {form.formState.errors.description && (
              <p className="mt-1 text-sm text-status-error">
                {form.formState.errors.description.message}
              </p>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              checked={form.watch('isActive')}
              onCheckedChange={(checked:boolean) => form.setValue('isActive', checked)}
            />
            <label className="text-sm font-medium text-metallic-white">
              Active Product
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Pricing */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Pricing & Inventory
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Price"
              type="number"
              step="0.01"
              {...form.register('price', { valueAsNumber: true })}
              error={form.formState.errors.price?.message}
              placeholder="0.00"
            />
            
            <div>
              <label className="block text-sm font-medium text-metallic-silver mb-2">
                Currency
              </label>
              <select
                {...form.register('currency')}
                className="w-full px-3 py-2 border border-metallic-lightGray bg-metallic-darkGray rounded-md text-metallic-white focus:ring-2 focus:ring-accent-500"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="CAD">CAD</option>
              </select>
            </div>

            {!isDigital && (
              <Input
                label="Stock Quantity"
                type="number"
                {...form.register('stockQuantity', { valueAsNumber: true })}
                error={form.formState.errors.stockQuantity?.message}
                placeholder="0"
              />
            )}
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              checked={isDigital}
              onCheckedChange={(checked:boolean) => form.setValue('isDigital', checked)}
            />
            <label className="text-sm font-medium text-metallic-white">
              Digital Product
            </label>
          </div>

          {!isDigital && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Input
                label="Weight (kg)"
                type="number"
                step="0.01"
                {...form.register('weight', { valueAsNumber: true })}
                placeholder="0.00"
              />
              <Input
                label="Length (cm)"
                type="number"
                {...form.register('dimensions.length', { valueAsNumber: true })}
                placeholder="0"
              />
              <Input
                label="Width (cm)"
                type="number"
                {...form.register('dimensions.width', { valueAsNumber: true })}
                placeholder="0"
              />
              <Input
                label="Height (cm)"
                type="number"
                {...form.register('dimensions.height', { valueAsNumber: true })}
                placeholder="0"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Images */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5" />
            Product Images
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FileUpload
            accept={{ 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] }}
            multiple
            onUpload={handleImageUpload}
            loading={uploadingImages}
          />

          {imageFields.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {imageFields.map((field, index) => (
                <div key={field.id} className="relative group">
                  <img
                    src={field.value}
                    alt={`Product image ${index + 1}`}
                    className="w-full h-32 object-cover rounded-md border border-metallic-lightGray"
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="destructive"
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => removeImage(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tags */}
      <Card>
        <CardHeader>
          <CardTitle>Tags</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              placeholder="Add a tag..."
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
            />
            <Button type="button" onClick={handleAddTag}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {tagFields.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tagFields.map((field, index) => (
                <Badge
                  key={field.id}
                  variant="secondary"
                  className="flex items-center gap-1"
                >
                  {field.value}
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-4 w-4 p-0 hover:bg-transparent"
                    onClick={() => removeTag(index)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="flex justify-end space-x-4">
        <Button type="button" variant="outline">
          Cancel
        </Button>
        <Button
          type="submit"
          loading={isLoading}
          loadingText="Saving..."
        >
          {initialData ? 'Update Product' : 'Create Product'}
        </Button>
      </div>
    </form>
  );
};