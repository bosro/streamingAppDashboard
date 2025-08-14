'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Plus, Search, Filter, MoreHorizontal, Eye, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { contentApi } from '@/lib/api';
import { Loading, TableSkeleton } from '@/components/ui/loading';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';

interface ContentItem {
  id: string;
  title: string;
  description: string;
  category: string;
  type: string;
  thumbnailUrl: string;
  duration: number;
  isPremium: boolean;
  isAdultContent: boolean;
  viewCount: number;
  downloadCount: number;
  createdAt: string;
  updatedAt: string;
}

export default function ContentPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const { data, isLoading, error } = useQuery({
    queryKey: ['content', searchQuery, selectedCategory],
    queryFn: () => contentApi.getContent({
      search: searchQuery || undefined,
      category: selectedCategory !== 'all' ? selectedCategory : undefined,
      page: 1,
      limit: 20,
    }),
  });

  const content = data?.data?.content || [];

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'VIDEOS', label: 'Videos' },
    { value: 'AUDIOBOOKS', label: 'Audiobooks' },
    { value: 'SHORTS', label: 'Shorts' },
    { value: 'MINDGASM', label: 'MindGasm' },
  ];

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const getStatusBadge = (item: ContentItem) => {
    const badges = [];
    
    if (item.isPremium) {
      badges.push(
        <Badge key="premium" variant="secondary" className="bg-accent-600 text-metallic-black">
          Premium
        </Badge>
      );
    }
    
    if (item.isAdultContent) {
      badges.push(
        <Badge key="adult" variant="destructive" className="bg-status-warning text-metallic-black">
          18+
        </Badge>
      );
    }
    
    return badges;
  };

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-status-error">Failed to load content</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-metallic-white">Content Management</h1>
          <p className="text-metallic-silver">Manage your platform's content library</p>
        </div>
        
        <Link href="/content/create">
          <Button className="w-full sm:w-auto">
            <Plus className="mr-2 h-4 w-4" />
            Add Content
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search content..."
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
              {categories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
            
            <Button variant="outline">
              <Filter className="mr-2 h-4 w-4" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Content Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <div className="space-y-4">
                  <div className="aspect-video bg-metallic-gray rounded-md shimmer" />
                  <div className="space-y-2">
                    <div className="h-4 bg-metallic-gray rounded shimmer" />
                    <div className="h-3 bg-metallic-gray rounded w-3/4 shimmer" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {content.map((item: ContentItem) => (
            <Card key={item.id} className="group hover:border-accent-500 transition-colors">
              <CardContent className="p-4">
                <div className="space-y-4">
                  {/* Thumbnail */}
                  <div className="relative aspect-video bg-metallic-gray rounded-md overflow-hidden">
                    {item.thumbnailUrl ? (
                      <img
                        src={item.thumbnailUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <Eye className="h-8 w-8 text-metallic-lightGray" />
                      </div>
                    )}
                    
                    {/* Duration badge */}
                    <div className="absolute bottom-2 right-2 bg-metallic-black/80 text-white text-xs px-2 py-1 rounded">
                      {formatDuration(item.duration)}
                    </div>
                    
                    {/* Actions overlay */}
                    <div className="absolute inset-0 bg-metallic-black/60 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button size="sm" variant="secondary">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="secondary">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Content info */}
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <h3 className="font-semibold text-metallic-white line-clamp-2">
                        {item.title}
                      </h3>
                      <Button variant="ghost" size="icon" className="shrink-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <p className="text-sm text-metallic-silver line-clamp-2">
                      {item.description}
                    </p>
                    
                    {/* Badges */}
                    <div className="flex flex-wrap gap-1">
                      <Badge variant="outline">{item.category}</Badge>
                      <Badge variant="outline">{item.type}</Badge>
                      {getStatusBadge(item)}
                    </div>
                    
                    {/* Stats */}
                    <div className="flex items-center justify-between text-sm text-metallic-silver">
                      <div className="flex items-center gap-4">
                        <span>{item.viewCount.toLocaleString()} views</span>
                        <span>{item.downloadCount} downloads</span>
                      </div>
                      <span>{formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && content.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Eye className="h-16 w-16 text-metallic-lightGray mb-4" />
            <h3 className="text-lg font-semibold text-metallic-white mb-2">No content found</h3>
            <p className="text-metallic-silver text-center mb-6">
              {searchQuery
                ? 'Try adjusting your search criteria or create new content.'
                : 'Start by creating your first piece of content.'}
            </p>
            <Link href="/content/create">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Create Content
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}