
'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import Cookies from 'js-cookie';
import { toast } from 'react-hot-toast';

interface User {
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

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, password: string) => Promise<void>;
  verifyEmail: (token: string) => Promise<void>;
  checkPermission: (permission: string) => boolean;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const isAuthenticated = !!user;

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      const token = Cookies.get('admin_token');
      
      if (token) {
        try {
          const response = await authApi.getCurrentUser();
          if (response.success) {
            setUser(response.data.user);
          }
        } catch (error) {
          console.error('Auth initialization error:', error);
          Cookies.remove('admin_token');
          Cookies.remove('admin_refresh_token');
        }
      }
      
      setIsLoading(false);
    };

    initAuth();
  }, []);

  // Auto-refresh token
  useEffect(() => {
    if (!isAuthenticated) return;

    const refreshInterval = setInterval(async () => {
      try {
        await refreshToken();
      } catch (error) {
        console.error('Auto refresh failed:', error);
        await logout();
      }
    }, 14 * 60 * 1000); // Refresh every 14 minutes

    return () => clearInterval(refreshInterval);
  }, [isAuthenticated]);

  const login = async (email: string, password: string): Promise<void> => {
    try {
      setIsLoading(true);
      const response = await authApi.login({ email, password });
      
      if (response.success) {
        Cookies.set('admin_token', response.data.tokens.accessToken, {
          expires: 7,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
        });
        
        Cookies.set('admin_refresh_token', response.data.tokens.refreshToken, {
          expires: 30,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
        });

        setUser(response.data.user);
        toast.success(`Welcome back, ${response.data.user.name}!`);
        router.push('/analytics');
      } else {
        throw new Error(response.message);
      }
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Login failed';
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string): Promise<void> => {
    try {
      setIsLoading(true);
      const response = await authApi.register({ email, password, name });
      
      if (response.success) {
        Cookies.set('admin_token', response.data.tokens.accessToken, {
          expires: 7,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
        });
        
        Cookies.set('admin_refresh_token', response.data.tokens.refreshToken, {
          expires: 30,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
        });

        setUser(response.data.user);
        toast.success('Registration successful! Welcome to the admin dashboard.');
        router.push('/analytics');
      } else {
        throw new Error(response.message);
      }
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Registration failed';
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      Cookies.remove('admin_token');
      Cookies.remove('admin_refresh_token');
      router.push('/login');
      toast.success('Logged out successfully');
    }
  };

  const updateUser = (userData: Partial<User>): void => {
    if (user) {
      setUser({ ...user, ...userData });
    }
  };

  const forgotPassword = async (email: string): Promise<void> => {
    try {
      const response = await authApi.forgotPassword(email);
      if (response.success) {
        toast.success('Password reset email sent! Check your inbox.');
      } else {
        throw new Error(response.message);
      }
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to send reset email';
      toast.error(message);
      throw error;
    }
  };

  const resetPassword = async (token: string, password: string): Promise<void> => {
    try {
      const response = await authApi.resetPassword(token, password);
      if (response.success) {
        toast.success('Password reset successful! You can now log in with your new password.');
        router.push('/login');
      } else {
        throw new Error(response.message);
      }
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Password reset failed';
      toast.error(message);
      throw error;
    }
  };

  const verifyEmail = async (token: string): Promise<void> => {
    try {
      const response = await authApi.verifyEmail(token);
      if (response.success) {
        if (user) {
          setUser({ ...user, isEmailVerified: true });
        }
        toast.success('Email verified successfully!');
      } else {
        throw new Error(response.message);
      }
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Email verification failed';
      toast.error(message);
      throw error;
    }
  };

  const checkPermission = (permission: string): boolean => {
    if (!user) return false;

    if (user.role === 'SUPER_ADMIN') return true;

    if (user.role === 'ADMIN') {
      const adminPermissions = [
        'read:analytics',
        'read:content',
        'create:content',
        'update:content',
        'delete:content',
        'read:products',
        'create:products',
        'update:products',
        'delete:products',
        'read:orders',
        'update:orders',
        'read:users',
        'update:users',
        'read:settings',
        'update:settings',
      ];
      return adminPermissions.includes(permission);
    }

    return false;
  };

  const refreshToken = async (): Promise<void> => {
    const refreshTokenValue = Cookies.get('admin_refresh_token');
    
    if (!refreshTokenValue) {
      throw new Error('No refresh token available');
    }

    try {
      const response = await authApi.refreshToken(refreshTokenValue);
      
      if (response.success) {
        Cookies.set('admin_token', response.data.tokens.accessToken, {
          expires: 7,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
        });
        
        if (response.data.tokens.refreshToken) {
          Cookies.set('admin_refresh_token', response.data.tokens.refreshToken, {
            expires: 30,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
          });
        }

        if (response.data.user) {
          setUser(response.data.user);
        }
      } else {
        throw new Error(response.message);
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    updateUser,
    forgotPassword,
    resetPassword,
    verifyEmail,
    checkPermission,
    refreshToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const withAuth = <P extends object>(
  Component: React.ComponentType<P>,
  requiredPermissions?: string[]
) => {
  return function AuthenticatedComponent(props: P) {
    const { isAuthenticated, isLoading, user, checkPermission } = useAuth();
    const router = useRouter();

    useEffect(() => {
      if (!isLoading) {
        if (!isAuthenticated) {
          router.push('/login');
          return;
        }

        if (requiredPermissions) {
          const hasPermissions = requiredPermissions.every(permission => 
            checkPermission(permission)
          );
          
          if (!hasPermissions) {
            toast.error('You do not have permission to access this page');
            router.push('/analytics');
            return;
          }
        }
      }
    }, [isAuthenticated, isLoading, user, router]);

    if (isLoading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-accent-500"></div>
        </div>
      );
    }

    if (!isAuthenticated) {
      return null;
    }

    return <Component {...props} />;
  };
};

export const usePermissions = () => {
  const { checkPermission, user } = useAuth();

  return {
    canRead: (resource: string) => checkPermission(`read:${resource}`),
    canCreate: (resource: string) => checkPermission(`create:${resource}`),
    canUpdate: (resource: string) => checkPermission(`update:${resource}`),
    canDelete: (resource: string) => checkPermission(`delete:${resource}`),
    isAdmin: user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN',
    isSuperAdmin: user?.role === 'SUPER_ADMIN',
    hasRole: (role: string) => user?.role === role,
  };
};
