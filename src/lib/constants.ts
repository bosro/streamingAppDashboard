export const APP_CONFIG = {
    name: 'MyStreaming Admin',
    version: '1.0.0',
    description: 'Admin dashboard for MyStreaming platform',
    author: 'MyStreaming Team',
    url: 'https://admin.mystreamingapp.com',
    supportEmail: 'support@mystreamingapp.com',
  };
  
  export const API_CONFIG = {
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1',
    timeout: 30000,
    retryAttempts: 3,
    retryDelay: 1000,
  };
  
  export const UPLOAD_CONFIG = {
    maxFileSize: 100 * 1024 * 1024, // 100MB
    allowedImageTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    allowedVideoTypes: ['video/mp4', 'video/webm', 'video/ogg'],
    allowedAudioTypes: ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4'],
    allowedDocumentTypes: ['application/pdf', 'text/plain'],
  };
  
  export const PAGINATION_CONFIG = {
    defaultPageSize: 20,
    pageSizeOptions: [10, 20, 50, 100],
    maxPageSize: 100,
  };
  
  export const ROUTES = {
    // Auth routes
    LOGIN: '/login',
    FORGOT_PASSWORD: '/forgot-password',
    
    // Dashboard routes
    DASHBOARD: '/analytics',
    ANALYTICS: '/analytics',
    CONTENT: '/content',
    CONTENT_CREATE: '/content/create',
    PRODUCTS: '/products',
    PRODUCT_CREATE: '/products/create',
    ORDERS: '/orders',
    USERS: '/users',
    SETTINGS: '/settings',
  } as const;
  
  export const USER_ROLES = {
    USER: 'USER',
    ADMIN: 'ADMIN',
    SUPER_ADMIN: 'SUPER_ADMIN',
  } as const;
  
  export const SUBSCRIPTION_TIERS = {
    FREE: 'FREE',
    STANDARD: 'STANDARD',
    PREMIUM: 'PREMIUM',
  } as const;
  
  export const CONTENT_CATEGORIES = {
    VIDEOS: 'VIDEOS',
    SHORTS: 'SHORTS',
    MINDGASM: 'MINDGASM',
    AUDIOBOOKS: 'AUDIOBOOKS',
  } as const;
  
  export const CONTENT_TYPES = {
    VIDEO: 'VIDEO',
    AUDIO: 'AUDIO',
  } as const;
  
  export const ORDER_STATUSES = {
    PENDING: 'PENDING',
    CONFIRMED: 'CONFIRMED',
    PROCESSING: 'PROCESSING',
    SHIPPED: 'SHIPPED',
    DELIVERED: 'DELIVERED',
    CANCELLED: 'CANCELLED',
    REFUNDED: 'REFUNDED',
  } as const;
  
  export const MESSAGE_TYPES = {
    SUPPORT: 'SUPPORT',
    FEEDBACK: 'FEEDBACK',
    BUG_REPORT: 'BUG_REPORT',
    GENERAL: 'GENERAL',
  } as const;
  
  export const NOTIFICATION_TYPES = {
    INFO: 'INFO',
    SUCCESS: 'SUCCESS',
    WARNING: 'WARNING',
    ERROR: 'ERROR',
  } as const;
  
  export const DATE_FORMATS = {
    DISPLAY: 'MMM dd, yyyy',
    DISPLAY_WITH_TIME: 'MMM dd, yyyy HH:mm',
    ISO: "yyyy-MM-dd'T'HH:mm:ss.SSSxxx",
    API: 'yyyy-MM-dd',
  } as const;
  
  export const THEME_CONFIG = {
    colors: {
      primary: '#FFC107',
      secondary: '#1A1A1A',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#3B82F6',
    },
    breakpoints: {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
    },
  } as const;
  
  export const VALIDATION_RULES = {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    password: {
      minLength: 8,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: false,
    },
    username: {
      minLength: 3,
      maxLength: 30,
      pattern: /^[a-zA-Z0-9_]+$/,
    },
  } as const;
  
  export const STORAGE_KEYS = {
    AUTH_TOKEN: 'admin_token',
    REFRESH_TOKEN: 'admin_refresh_token',
    USER_DATA: 'user_data',
    THEME: 'theme',
    SIDEBAR_COLLAPSED: 'sidebar_collapsed',
  } as const;
  
  export const ERROR_MESSAGES = {
    NETWORK_ERROR: 'Network error. Please check your connection.',
    UNAUTHORIZED: 'You are not authorized to perform this action.',
    FORBIDDEN: 'Access denied. Insufficient permissions.',
    NOT_FOUND: 'The requested resource was not found.',
    SERVER_ERROR: 'Internal server error. Please try again later.',
    VALIDATION_ERROR: 'Please check your input and try again.',
    FILE_TOO_LARGE: 'File size exceeds the maximum allowed limit.',
    INVALID_FILE_TYPE: 'File type is not supported.',
  } as const;