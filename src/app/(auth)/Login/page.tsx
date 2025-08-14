import React from 'react';
import { Metadata } from 'next';
import { LoginForm } from '@/components/forms/login-form';

export const metadata: Metadata = {
  title: 'Login | MyStreaming Admin',
  description: 'Access your admin dashboard',
};

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-metallic-black via-metallic-darkGray to-metallic-black">
      <div className="w-full max-w-md space-y-8 p-8">
        {/* Logo */}
        <div className="text-center">
          <div className="mx-auto h-16 w-16 rounded-xl bg-gradient-to-br from-accent-500 to-accent-700 flex items-center justify-center mb-4">
            <span className="text-metallic-black font-bold text-xl">MS</span>
          </div>
          <h2 className="text-3xl font-bold text-metallic-white">
            Admin Dashboard
          </h2>
          <p className="mt-2 text-metallic-silver">
            Sign in to your account to continue
          </p>
        </div>

        {/* Login Form */}
        <LoginForm />

        {/* Footer */}
        <div className="text-center">
          <p className="text-sm text-metallic-silver">
            Protected by enterprise-grade security
          </p>
        </div>
      </div>
    </div>
  );
}