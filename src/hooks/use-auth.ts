'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/auth-provider';
import { toast } from 'react-hot-toast';
import Cookies from 'js-cookie';
import { User } from '@/types';

export function useAuthStatus() {
  const { user, isLoading, isAuthenticated } = useAuth();
  
  return {
    user,
    isLoading,
    isAuthenticated,
    isAdmin: user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN',
    isSuperAdmin: user?.role === 'SUPER_ADMIN',
    isEmailVerified: user?.isEmailVerified || false,
    isActive: user?.isActive || false,
    subscriptionTier: user?.subscriptionTier || 'FREE',
  };
}

export function usePermissions() {
  const { user, checkPermission } = useAuth();

  const hasPermission = useCallback((permission: string) => {
    return checkPermission(permission);
  }, [checkPermission]);

  const hasRole = useCallback((role: string) => {
    return user?.role === role;
  }, [user?.role]);

  const hasAnyRole = useCallback((roles: string[]) => {
    return roles.some((role) => user?.role === role);
  }, [user?.role]);

  const canAccessResource = useCallback(
    (resource: string, action: 'read' | 'create' | 'update' | 'delete' = 'read') => {
      return hasPermission(`${action}:${resource}`);
    },
    [hasPermission]
  );

  return {
    hasPermission,
    hasRole,
    hasAnyRole,
    canAccessResource,
    canViewAnalytics: hasPermission('read:analytics'),
    canManageContent: hasPermission('create:content') && hasPermission('update:content'),
    canDeleteContent: hasPermission('delete:content'),
    canManageProducts: hasPermission('create:products') && hasPermission('update:products'),
    canDeleteProducts: hasPermission('delete:products'),
    canViewOrders: hasPermission('read:orders'),
    canUpdateOrders: hasPermission('update:orders'),
    canViewUsers: hasPermission('read:users'),
    canManageUsers: hasPermission('update:users'),
    canDeleteUsers: hasPermission('delete:users'),
    canManageSettings: hasPermission('update:settings'),
    isUser: hasRole('USER'),
    isAdmin: hasRole('ADMIN'),
    isSuperAdmin: hasRole('SUPER_ADMIN'),
    isStaff: hasAnyRole(['ADMIN', 'SUPER_ADMIN']),
    user,
  };
}

export function useLogin() {
  const { login } = useAuth();
  const router = useRouter();

  const loginUser = useCallback(
    async (credentials: { email: string; password: string; rememberMe?: boolean }) => {
      try {
        if (!credentials.email || !credentials.password) {
          throw new Error('Email and password are required');
        }

        if (!credentials.email.includes('@')) {
          throw new Error('Please enter a valid email address');
        }

        if (credentials.password.length < 6) {
          throw new Error('Password must be at least 6 characters');
        }

        await login(credentials.email, credentials.password);
        return { success: true };
      } catch (error: any) {
        const message = error.message || 'Login failed. Please try again.';
        toast.error(message);
        throw error;
      }
    },
    [login]
  );

  return { loginUser };
}

export function useLogout() {
  const { logout } = useAuth();
  const router = useRouter();

  const logoutUser = useCallback(
    async (options?: { redirect?: boolean; showToast?: boolean }) => {
      const { redirect = true, showToast = true } = options || {};

      try {
        await logout();

        if (showToast) {
          toast.success('Logged out successfully');
        }

        if (redirect) {
          router.push('/login');
        }
      } catch (error: any) {
        console.error('Logout error:', error);
        if (showToast) {
          toast.error('Error during logout');
        }
      }
    },
    [logout, router]
  );

  return { logoutUser };
}

export function useRegister() {
  const { register } = useAuth();

  const registerUser = useCallback(
    async (userData: { name: string; email: string; password: string; confirmPassword: string }) => {
      try {
        if (!userData.name || !userData.email || !userData.password) {
          throw new Error('All fields are required');
        }

        if (userData.password !== userData.confirmPassword) {
          throw new Error('Passwords do not match');
        }

        if (userData.password.length < 8) {
          throw new Error('Password must be at least 8 characters');
        }

        if (!userData.email.includes('@')) {
          throw new Error('Please enter a valid email address');
        }

        await register(userData.email, userData.password, userData.name);
        return { success: true };
      } catch (error: any) {
        const message = error.message || 'Registration failed. Please try again.';
        toast.error(message);
        throw error;
      }
    },
    [register]
  );

  return { registerUser };
}

export function usePasswordReset() {
  const { forgotPassword, resetPassword } = useAuth();

  const requestPasswordReset = useCallback(
    async (email: string) => {
      try {
        if (!email || !email.includes('@')) {
          throw new Error('Please enter a valid email address');
        }

        await forgotPassword(email);
        toast.success('Password reset email sent! Check your inbox.');
        return { success: true };
      } catch (error: any) {
        const message = error.message || 'Failed to send reset email';
        toast.error(message);
        throw error;
      }
    },
    [forgotPassword]
  );

  const resetUserPassword = useCallback(
    async (token: string, newPassword: string, confirmPassword: string) => {
      try {
        if (!token || !newPassword || !confirmPassword) {
          throw new Error('All fields are required');
        }

        if (newPassword !== confirmPassword) {
          throw new Error('Passwords do not match');
        }

        if (newPassword.length < 8) {
          throw new Error('Password must be at least 8 characters');
        }

        await resetPassword(token, newPassword);
        return { success: true };
      } catch (error: any) {
        const message = error.message || 'Password reset failed';
        toast.error(message);
        throw error;
      }
    },
    [resetPassword]
  );

  return {
    requestPasswordReset,
    resetUserPassword,
  };
}

export function useTokens() {
  const { refreshToken } = useAuth();

  const getAccessToken = useCallback(() => {
    return Cookies.get('admin_token');
  }, []);

  const getRefreshToken = useCallback(() => {
    return Cookies.get('admin_refresh_token');
  }, []);

  const clearTokens = useCallback(() => {
    Cookies.remove('admin_token');
    Cookies.remove('admin_refresh_token');
  }, []);

  const refreshAccessToken = useCallback(
    async () => {
      try {
        await refreshToken();
        return { success: true };
      } catch (error) {
        clearTokens();
        throw error;
      }
    },
    [refreshToken, clearTokens]
  );

  const isTokenExpired = useCallback((token?: string) => {
    if (!token) return true;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp < currentTime;
    } catch {
      return true;
    }
  }, []);

  return {
    getAccessToken,
    getRefreshToken,
    clearTokens,
    refreshAccessToken,
    isTokenExpired,
  };
}

export function useUserProfile() {
  const { user, updateUser } = useAuth();

  const updateProfile = useCallback(
    async (updates: Partial<User>) => {
      try {
        if (!user) {
          throw new Error('No user is authenticated');
        }
        await updateUser(updates);
        toast.success('Profile updated successfully');
        return { success: true };
      } catch (error: any) {
        const message = error.message || 'Failed to update profile';
        toast.error(message);
        throw error;
      }
    },
    [updateUser, user]
  );

  return {
    user,
    updateProfile,
    isProfileComplete: !!(user?.name && user?.email && user?.isEmailVerified),
  };
}

export function useSession() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { getAccessToken, isTokenExpired, refreshAccessToken } = useTokens();

  const checkSession = useCallback(
    async () => {
      const token = getAccessToken();

      if (!token || isTokenExpired(token)) {
        try {
          await refreshAccessToken();
          return { valid: true };
        } catch {
          return { valid: false };
        }
      }

      return { valid: true };
    },
    [getAccessToken, isTokenExpired, refreshAccessToken]
  );

  const getSessionInfo = useCallback(() => {
    return {
      user,
      isAuthenticated,
      isLoading,
      sessionValid: isAuthenticated && !!getAccessToken(),
    };
  }, [user, isAuthenticated, isLoading, getAccessToken]);

  return {
    checkSession,
    getSessionInfo,
    isSessionValid: isAuthenticated && !!getAccessToken(),
  };
}

export function useRoleGuard() {
  const { isAuthenticated, user } = useAuth();
  const router = useRouter();

  const requireAuth = useCallback(
    (redirectTo = '/login') => {
      if (!isAuthenticated) {
        router.push(redirectTo);
        return false;
      }
      return true;
    },
    [isAuthenticated, router]
  );

  const requireRole = useCallback(
    (requiredRole: string | string[], redirectTo = '/analytics') => {
      if (!isAuthenticated || !user) {
        router.push('/login');
        return false;
      }

      const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
      const hasRequiredRole = roles.includes(user.role);

      if (!hasRequiredRole) {
        toast.error('You do not have permission to access this page');
        router.push(redirectTo);
        return false;
      }

      return true;
    },
    [isAuthenticated, user, router]
  );

  const requirePermission = useCallback(
    (permission: string, redirectTo = '/analytics') => {
      const { hasPermission } = usePermissions();

      if (!hasPermission(permission)) {
        toast.error('You do not have permission to access this page');
        router.push(redirectTo);
        return false;
      }

      return true;
    },
    [router]
  );

  return {
    requireAuth,
    requireRole,
    requirePermission,
  };
}

export default {
  useAuthStatus,
  usePermissions,
  useLogin,
  useLogout,
  useRegister,
  usePasswordReset,
  useTokens,
  useUserProfile,
  useSession,
  useRoleGuard,
};
