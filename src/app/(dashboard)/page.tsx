
import React from 'react';
import { redirect } from 'next/navigation';

export default function DashboardPage() {
  // Redirect dashboard root to analytics
  redirect('/analytics');
}

