"use client";


import { useState, useCallback, SetStateAction } from 'react';
import { api } from '@/lib/api';
import { toast } from 'react-hot-toast';

interface UseApiOptions<T = any> {
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
  showSuccessToast?: boolean | string;
  showErrorToast?: boolean;
}

interface ApiState<T = any> {
  data: T | null;
  error: string | null;
  isLoading: boolean;
}

export function useApi<T = any>(options: UseApiOptions<T> = {}) {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    error: null,
    isLoading: false,
  });

  const {
    onSuccess,
    onError,
    showSuccessToast = false,
    showErrorToast = true,
  } = options;

  const execute = useCallback(async (apiCall: () => Promise<any>) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await apiCall();
      const data = response.data;

      setState({
        data,
        error: null,
        isLoading: false,
      });

      if (onSuccess) {
        onSuccess(data);
      }

      if (showSuccessToast) {
        const message = typeof showSuccessToast === 'string' 
          ? showSuccessToast 
          : 'Operation completed successfully';
        toast.success(message);
      }

      return data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
      
      setState({
        data: null,
        error: errorMessage,
        isLoading: false,
      });

      if (onError) {
        onError(error);
      }

      if (showErrorToast) {
        toast.error(errorMessage);
      }

      throw error;
    }
  }, [onSuccess, onError, showSuccessToast, showErrorToast]);

  const reset = useCallback(() => {
    setState({
      data: null,
      error: null,
      isLoading: false,
    });
  }, []);

  return {
    ...state,
    execute,
    reset,
    setState, // Explicitly return setState
  };
}

// Specific API hooks
export function useApiCall<T = any>(
  apiFunction: (...args: any[]) => Promise<any>,
  options: UseApiOptions<T> = {}
) {
  const { execute, ...state } = useApi<T>(options);

  const call = useCallback((...args: any[]) => {
    return execute(() => apiFunction(...args));
  }, [execute, apiFunction]);

  return {
    ...state,
    call,
  };
}

// GET request hook
export function useGet<T = any>(
  url: string,
  options: UseApiOptions<T> = {}
) {
  return useApiCall<T>((params?: any) => api.get(url, { params }), options);
}

// POST request hook
export function usePost<T = any>(
  url: string,
  options: UseApiOptions<T> = {}
) {
  return useApiCall<T>((data?: any) => api.post(url, data), options);
}

// PUT request hook
export function usePut<T = any>(
  url: string,
  options: UseApiOptions<T> = {}
) {
  return useApiCall<T>((data?: any) => api.put(url, data), options);
}

// PATCH request hook
export function usePatch<T = any>(
  url: string,
  options: UseApiOptions<T> = {}
) {
  return useApiCall<T>((data?: any) => api.patch(url, data), options);
}

// DELETE request hook
export function useDelete<T = any>(
  url: string,
  options: UseApiOptions<T> = {}
) {
  return useApiCall<T>(() => api.delete(url), options);
}

// File upload hook
export function useUpload(options: UseApiOptions = {}) {
  const { execute, ...state } = useApi(options);

  const upload = useCallback((file: File, onProgress?: (progress: number) => void) => {
    return execute(() => api.uploadFile(file, onProgress));
  }, [execute]);

  return {
    ...state,
    upload,
  };
}

// Batch operations hook
export function useBatch<T = any>(options: UseApiOptions<T[]> = {}) {
  const { execute, ...state } = useApi<T[]>(options);

  const batch = useCallback((apiCalls: (() => Promise<any>)[]) => {
    return execute(() => Promise.all(apiCalls.map(call => call())));
  }, [execute]);

  return {
    ...state,
    batch,
  };
}

// Optimistic update hook
export function useOptimisticUpdate<T = any>(
  initialData: T,
  options: UseApiOptions<T> = {}
) {
  const [optimisticData, setOptimisticData] = useState<T>(initialData);
  const { execute, ...state } = useApi<T>(options);

  const updateOptimistically = useCallback((
    newData: T,
    apiCall: () => Promise<any>,
    rollbackData?: T
  ) => {
    // Apply optimistic update
    setOptimisticData(newData);

    return execute(apiCall).catch((error) => {
      // Rollback on error
      setOptimisticData(rollbackData || initialData);
      throw error;
    });
  }, [execute, initialData]);

  return {
    ...state,
    data: optimisticData,
    updateOptimistically,
    setOptimisticData,
  };
}

// Retry hook
export function useRetry<T = any>(
  maxRetries: number = 3,
  retryDelay: number = 1000,
  options: UseApiOptions<T> = {}
) {
  const { execute, ...state } = useApi<T>(options);

  const executeWithRetry = useCallback(async (apiCall: () => Promise<any>) => {
    let lastError: any;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await execute(apiCall);
      } catch (error) {
        lastError = error;
        
        if (attempt < maxRetries) {
          // Wait before retrying
          await new Promise(resolve => setTimeout(resolve, retryDelay * (attempt + 1)));
        }
      }
    }

    throw lastError;
  }, [execute, maxRetries, retryDelay]);

  return {
    ...state,
    executeWithRetry,
  };
}

// Cache hook (simple in-memory cache)
const cache = new Map<string, { data: any; timestamp: number; ttl: number }>();

export function useCachedApi<T = any>(
  cacheKey: string,
  ttl: number = 5 * 60 * 1000, // 5 minutes default
  options: UseApiOptions<T> = {}
) {
  const { execute, setState, ...state } = useApi<T>(options); // Destructure setState from useApi

  const executeWithCache = useCallback(async (apiCall: () => Promise<any>) => {
    const now = Date.now();
    const cached = cache.get(cacheKey);

    // Return cached data if valid
    if (cached && now - cached.timestamp < cached.ttl) {
      setState({
        data: cached.data,
        error: null,
        isLoading: false,
      });
      return cached.data;
    }

    // Execute API call and cache result
    const result = await execute(apiCall);
    cache.set(cacheKey, {
      data: result,
      timestamp: now,
      ttl,
    });

    return result;
  }, [execute, cacheKey, ttl, setState]);

  const clearCache = useCallback(() => {
    cache.delete(cacheKey);
  }, [cacheKey]);

  const clearAllCache = useCallback(() => {
    cache.clear();
  }, []);

  return {
    ...state,
    executeWithCache,
    clearCache,
    clearAllCache,
  };
}
