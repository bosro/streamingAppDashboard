'use client';

import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { ContentForm } from '@/components/forms/content-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loading } from '@/components/ui/loading';
import { contentApi } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Edit, Trash2, Eye, Download } from 'lucide-react';
import Link from 'next/link';

export default function ContentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = React.useState(false);

  const { data: content, isLoading, error } = useQuery({
    queryKey: ['content', params.id],
    queryFn: () => contentApi.getContentById(params.id as string),
  });

  const updateContentMutation = useMutation({
    mutationFn: (data: any) => contentApi.updateContent(params.id as string, data),
    onSuccess: () => {
      toast.success('Content updated successfully');
      queryClient.invalidateQueries({ queryKey: ['content'] });
      setIsEditing(false);
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update content');
    },
  });

  const deleteContentMutation = useMutation({
    mutationFn: () => contentApi.deleteContent(params.id as string),
    onSuccess: () => {
      toast.success('Content deleted successfully');
      router.push('/content');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete content');
    },
  });

  const handleUpdate = (data: any) => {
    updateContentMutation.mutate(data);
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this content?')) {
      deleteContentMutation.mutate();
    }
  };

  if (isLoading) return <Loading fullScreen />;
  if (error) return <div>Error loading content</div>;

  const contentData = content?.data?.content;

  if (isEditing) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" onClick={() => setIsEditing(false)}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-metallic-white">Edit Content</h1>
              <p className="text-metallic-silver">Update content information</p>
            </div>
          </div>
        </div>

        <ContentForm
          initialData={contentData}
          onSubmit={handleUpdate}
          isLoading={updateContentMutation.isPending}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/content">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-metallic-white">{contentData?.title}</h1>
            <p className="text-metallic-silver">Content Details</p>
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

      {/* Content Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Content Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-metallic-silver">Title</label>
              <p className="text-metallic-white">{contentData?.title}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-metallic-silver">Description</label>
              <p className="text-metallic-white">{contentData?.description || 'No description'}</p>
            </div>
            
            <div className="flex gap-4">
              <div>
                <label className="text-sm font-medium text-metallic-silver">Category</label>
                <div className="mt-1">
                  <Badge variant="outline">{contentData?.category}</Badge>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-metallic-silver">Type</label>
                <div className="mt-1">
                  <Badge variant="secondary">{contentData?.type}</Badge>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              {contentData?.isPremium && <Badge variant="default">Premium</Badge>}
              {contentData?.isAdultContent && <Badge variant="warning">18+</Badge>}
              {contentData?.isPublished && <Badge variant="success">Published</Badge>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Statistics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-metallic-silver">Views</label>
                <p className="text-2xl font-bold text-metallic-white">{contentData?.viewCount || 0}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-metallic-silver">Downloads</label>
                <p className="text-2xl font-bold text-metallic-white">{contentData?.downloadCount || 0}</p>
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium text-metallic-silver">Duration</label>
              <p className="text-metallic-white">
                {contentData?.duration ? `${Math.floor(contentData.duration / 60)}:${(contentData.duration % 60).toString().padStart(2, '0')}` : 'Unknown'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Preview */}
      {contentData?.thumbnailUrl && (
        <Card>
          <CardHeader>
            <CardTitle>Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <img
              src={contentData.thumbnailUrl}
              alt={contentData.title}
              className="w-full max-w-md h-48 object-cover rounded-lg"
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}