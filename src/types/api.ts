export interface ApiError {
    message: string;
    code?: string;
    status?: number;
    details?: any;
  }
  
  export interface ApiRequestConfig {
    baseURL?: string;
    timeout?: number;
    headers?: Record<string, string>;
    withCredentials?: boolean;
  }
  
  export interface UploadProgress {
    loaded: number;
    total: number;
    percentage: number;
  }
  
  export interface FileUploadOptions {
    onProgress?: (progress: UploadProgress) => void;
    signal?: AbortSignal;
  }
  
  // Content API types
  export interface ContentFilters {
    category?: string;
    type?: 'VIDEO' | 'AUDIO';
    search?: string;
    isPremium?: boolean;
    isAdultContent?: boolean;
    isPublished?: boolean;
    page?: number;
    limit?: number;
  }
  
  export interface ContentCreateRequest {
    title: string;
    description?: string;
    category: 'VIDEOS' | 'SHORTS' | 'MINDGASM' | 'AUDIOBOOKS';
    type: 'VIDEO' | 'AUDIO';
    fileUrl?: string;
    hlsUrl?: string;
    thumbnailUrl?: string;
    duration?: number;
    isPremium?: boolean;
    isAdultContent?: boolean;
    tags?: string[];
    isPublished?: boolean;
  }
  
  // Product API types
  export interface ProductFilters {
    category?: string;
    search?: string;
    inStock?: boolean;
    isDigital?: boolean;
    isActive?: boolean;
    priceMin?: number;
    priceMax?: number;
    page?: number;
    limit?: number;
  }
  
  export interface ProductCreateRequest {
    name: string;
    description: string;
    price: number;
    currency: string;
    category: string;
    images: string[];
    stockQuantity: number;
    isDigital: boolean;
    weight?: number;
    dimensions?: {
      length?: number;
      width?: number;
      height?: number;
    };
    tags?: string[];
    isActive?: boolean;
  }
  
  // Order API types
  export interface OrderFilters {
    status?: string;
    userId?: string;
    search?: string;
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    limit?: number;
  }
  
  // User API types
  export interface UserFilters {
    role?: string;
    subscriptionTier?: string;
    isActive?: boolean;
    isEmailVerified?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  }