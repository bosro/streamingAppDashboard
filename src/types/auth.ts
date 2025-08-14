export interface User {
    id: string;
    email: string;
    name: string;
    role: 'USER' | 'ADMIN' | 'SUPER_ADMIN';
    subscriptionTier: 'FREE' | 'STANDARD' | 'PREMIUM';
    isEmailVerified: boolean;
    isActive: boolean;
    avatar?: string;
    createdAt: string;
    updatedAt: string;
    lastLoginAt?: string;
  }
  
  export interface LoginCredentials {
    email: string;
    password: string;
    rememberMe?: boolean;
  }
  
  export interface RegisterData {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
  }
  
  export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  }
  
  export interface AuthResponse {
    success: boolean;
    message: string;
    data: {
      user: User;
      tokens: AuthTokens;
    };
  }
  
  export interface PasswordResetRequest {
    email: string;
  }
  
  export interface PasswordResetData {
    token: string;
    password: string;
    confirmPassword: string;
  }
  
  export interface ChangePasswordData {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }
  
  export interface AuthState {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    tokens: AuthTokens | null;
  }
  
  export interface PermissionCheck {
    resource: string;
    action: 'create' | 'read' | 'update' | 'delete' | 'manage';
  }
  
  export interface UserPermissions {
    canCreateContent: boolean;
    canManageProducts: boolean;
    canViewAnalytics: boolean;
    canManageUsers: boolean;
    canAccessSettings: boolean;
    canDeleteData: boolean;
  }