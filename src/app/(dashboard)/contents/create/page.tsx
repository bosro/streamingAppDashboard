'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { ContentForm } from '@/components/forms/content-form';
import { contentApi } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function CreateContentPage() {
  const router = useRouter();

  const createContentMutation = useMutation({
    mutationFn: contentApi.createContent,
    onSuccess: (response) => {
      toast.success('Content created successfully');
      router.push(`/content/${response.data.content.id}`);
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create content');
    },
  });

  const handleSubmit = async (data: any) => {
    createContentMutation.mutate(data);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link href="/content">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        
        <div>
          <h1 className="text-3xl font-bold text-metallic-white">Create Content</h1>
          <p className="text-metallic-silver">Upload new video or audio content</p>
        </div>
      </div>

      {/* Form */}
      <ContentForm
        onSubmit={handleSubmit}
        isLoading={createContentMutation.isPending}
      />
    </div>
  );
}