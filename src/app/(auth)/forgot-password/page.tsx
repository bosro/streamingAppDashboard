'use client';

import React from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { useAuth } from '@/components/providers/auth-provider';
import { Mail, ArrowLeft } from 'lucide-react';
import { toast } from 'react-hot-toast';

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const { forgotPassword } = useAuth();

  const form = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    try {
      await forgotPassword(data.email);
      setIsSubmitted(true);
    } catch (error) {
      // Error handled by auth hook
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-metallic-black via-metallic-darkGray to-metallic-black">
        <div className="w-full max-w-md space-y-8 p-8">
          <Card className="bg-metallic-darkGray/80 backdrop-blur-sm border-metallic-lightGray">
            <CardContent className="p-8 text-center">
              <div className="mx-auto h-16 w-16 rounded-full bg-status-success/20 flex items-center justify-center mb-4">
                <Mail className="h-8 w-8 text-status-success" />
              </div>

              <h2 className="text-2xl font-bold text-metallic-white mb-2">
                Check your email
              </h2>

              <p className="text-metallic-silver mb-6">
                We've sent a password reset link to your email address. Please check your inbox and follow the instructions.
              </p>

              <div className="space-y-4">
                <Button
                  onClick={() => setIsSubmitted(false)}
                  variant="outline"
                  className="w-full"
                >
                  Try another email
                </Button>

                <Link href="/login">
                  <Button variant="ghost" className="w-full">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to login
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-metallic-black via-metallic-darkGray to-metallic-black">
      <div className="w-full max-w-md space-y-8 p-8">
        <div className="text-center">
          <div className="mx-auto h-16 w-16 rounded-xl bg-gradient-to-br from-accent-500 to-accent-700 flex items-center justify-center mb-4">
            <span className="text-metallic-black font-bold text-xl">MS</span>
          </div>
          <h2 className="text-3xl font-bold text-metallic-white">
            Forgot Password
          </h2>
          <p className="mt-2 text-metallic-silver">
            Enter your email address and we'll send you a reset link
          </p>
        </div>

        <Card className="bg-metallic-darkGray/80 backdrop-blur-sm border-metallic-lightGray">
          <CardContent className="p-8">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <Input
                label="Email Address"
                type="email"
                {...form.register('email')}
                error={form.formState.errors.email?.message}
                placeholder="Enter your email address"
                leftIcon={<Mail className="h-4 w-4" />}
                autoComplete="email"
              />

              <Button
                type="submit"
                className="w-full"
                loading={form.formState.isSubmitting}
                loadingText="Sending reset link..."
              >
                Send Reset Link
              </Button>

              <div className="text-center">
                <Link
                  href="/login"
                  className="text-sm text-accent-500 hover:text-accent-400 hover:underline inline-flex items-center"
                >
                  <ArrowLeft className="mr-1 h-4 w-4" />
                  Back to login
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
