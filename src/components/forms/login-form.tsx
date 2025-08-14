'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '../providers/auth-provider';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().default(false),
});

type LoginFormData = z.infer<typeof loginSchema>;

export const LoginForm: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      await login(data.email, data.password);
    } catch (error) {
      // Error is handled by the auth hook
    }
  };

  return (
    <Card className="bg-metallic-darkGray/80 backdrop-blur-sm border-metallic-lightGray">
      <CardContent className="p-8">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              {...form.register('email')}
              error={form.formState.errors.email?.message}
              placeholder="admin@mystreamingapp.com"
              leftIcon={<Mail className="h-4 w-4" />}
              autoComplete="email"
            />

            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              {...form.register('password')}
              error={form.formState.errors.password?.message}
              placeholder="Enter your password"
              leftIcon={<Lock className="h-4 w-4" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-metallic-lightGray hover:text-metallic-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              autoComplete="current-password"
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center">
              <input
                type="checkbox"
                {...form.register('rememberMe')}
                className="h-4 w-4 text-accent-600 bg-metallic-darkGray border-metallic-lightGray rounded focus:ring-accent-500"
              />
              <span className="ml-2 text-sm text-metallic-silver">Remember me</span>
            </label>

            <Link
              href="/forgot-password"
              className="text-sm text-accent-500 hover:text-accent-400 hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <Button
            type="submit"
            className="w-full"
            loading={form.formState.isSubmitting}
            loadingText="Signing in..."
          >
            Sign In
          </Button>
        </form>

        {/* Demo Credentials */}
        <div className="mt-6 p-4 bg-metallic-gray/50 rounded-md">
          <p className="text-sm font-medium text-metallic-white mb-2">Demo Credentials:</p>
          <div className="text-sm text-metallic-silver space-y-1">
            <p><strong>Email:</strong> admin@mystreamingapp.com</p>
            <p><strong>Password:</strong> admin123!</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};