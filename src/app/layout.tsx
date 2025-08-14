import { Inter } from 'next/font/google';
import { Metadata, Viewport } from 'next';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { QueryProvider } from '@/components/providers/query-provider';
import { AuthProvider } from '@/components/providers/auth-provider';
import { Toaster } from 'react-hot-toast';
import './globals.css';

const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const viewport: Viewport = {
  themeColor: '#FFC107',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: {
    default: 'MyStreaming Admin Dashboard',
    template: '%s | MyStreaming Admin',
  },
  description: 'Comprehensive admin dashboard for MyStreaming platform management. Manage content, users, orders, and analytics with powerful administrative tools.',
  keywords: [
    'admin dashboard',
    'streaming platform',
    'content management',
    'user management',
    'analytics',
    'e-commerce',
    'subscription management',
    'video streaming',
    'audio content',
    'admin panel',
  ],
  authors: [
    { name: 'MyStreaming Team', url: 'https://mystreamingapp.com' },
  ],
  creator: 'MyStreaming',
  publisher: 'MyStreaming',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://admin.mystreamingapp.com'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_APP_URL || 'https://admin.mystreamingapp.com',
    title: 'MyStreaming Admin Dashboard',
    description: 'Manage your streaming platform with powerful admin tools and comprehensive analytics.',
    siteName: 'MyStreaming Admin',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'MyStreaming Admin Dashboard Preview',
        type: 'image/png',
      },
      {
        url: '/og-image-square.png',
        width: 400,
        height: 400,
        alt: 'MyStreaming Admin Logo',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MyStreaming Admin Dashboard',
    description: 'Comprehensive admin tools for streaming platform management.',
    creator: '@mystreamingapp',
    images: ['/og-image.png'],
  },
  robots: {
    index: false, // Don't index admin pages
    follow: false,
    noarchive: true,
    nosnippet: true,
    noimageindex: true,
    nocache: true,
    'max-video-preview': -1,
    'max-image-preview': 'none',
    'max-snippet': -1,
  },
  verification: {
    google: process.env.GOOGLE_VERIFICATION,
    yandex: process.env.YANDEX_VERIFICATION,
    other: {
      'msvalidate.01': process.env.BING_VERIFICATION || '',
    },
  },
  category: 'technology',
  classification: 'business',
  other: {
    'mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-status-bar-style': 'black-translucent',
    'apple-mobile-web-app-title': 'MyStreaming Admin',
    'application-name': 'MyStreaming Admin',
    'msapplication-TileColor': '#FFC107',
    'msapplication-config': '/browserconfig.xml',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        {/* Preload critical fonts */}
        <link
          rel="preload"
          href="/fonts/inter-var.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        
        {/* Favicon and icons */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        
        {/* DNS prefetch for external domains */}
        <link rel="dns-prefetch" href="//fonts.googleapis.com" />
        <link rel="dns-prefetch" href="//www.google-analytics.com" />
        
        {/* Preconnect to external domains */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        
        {/* Security headers */}
        <meta httpEquiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline' fonts.googleapis.com; font-src 'self' fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self' https:;" />
        <meta httpEquiv="X-Content-Type-Options" content="nosniff" />
        <meta httpEquiv="X-Frame-Options" content="DENY" />
        <meta httpEquiv="X-XSS-Protection" content="1; mode=block" />
        <meta httpEquiv="Referrer-Policy" content="strict-origin-when-cross-origin" />
        
        {/* Performance hints */}
        <meta httpEquiv="X-DNS-Prefetch-Control" content="on" />
        
        {/* Color scheme */}
        <meta name="color-scheme" content="dark" />
        <meta name="supported-color-schemes" content="dark" />
      </head>
      <body className={`${inter.className} bg-metallic-black text-metallic-white antialiased`}>
        {/* Theme Provider */}
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          {/* React Query Provider */}
          <QueryProvider>
            {/* Auth Provider */}
            <AuthProvider>
              {/* Main App Content */}
              <main className="min-h-screen">
                {children}
              </main>
              
              {/* Toast Notifications */}
              <Toaster
                position="top-right"
                gutter={8}
                containerClassName=""
                containerStyle={{}}
                toastOptions={{
                  // Default options for all toasts
                  duration: 4000,
                  style: {
                    background: '#1A1A1A',
                    color: '#FFFFFF',
                    border: '1px solid #404040',
                    borderRadius: '8px',
                    fontSize: '14px',
                    maxWidth: '500px',
                  },
                  // Success toast options
                  success: {
                    duration: 3000,
                    iconTheme: {
                      primary: '#10B981',
                      secondary: '#FFFFFF',
                    },
                    style: {
                      border: '1px solid #10B981',
                    },
                  },
                  // Error toast options
                  error: {
                    duration: 5000,
                    iconTheme: {
                      primary: '#EF4444',
                      secondary: '#FFFFFF',
                    },
                    style: {
                      border: '1px solid #EF4444',
                    },
                  },
                  // Loading toast options
                  loading: {
                    duration: Infinity,
                    style: {
                      border: '1px solid #FFC107',
                    },
                  },
                }}
              />
            </AuthProvider>
          </QueryProvider>
        </ThemeProvider>
        
        {/* Analytics Scripts (only in production) */}
        {process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_GA_ID && (
          <>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${process.env.NEXT_PUBLIC_GA_ID}', {
                    page_title: document.title,
                    page_location: window.location.href,
                  });
                `,
              }}
            />
          </>
        )}
      </body>
    </html>
  );
}