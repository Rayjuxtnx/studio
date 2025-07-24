
'use client';

import type { Metadata } from 'next';
import { usePathname } from 'next/navigation';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { CartProvider } from '@/hooks/use-cart';
import { AuthProvider } from '@/hooks/use-auth';
import { WishlistProvider } from '@/hooks/use-wishlist';
import { ThemeProvider } from '@/components/theme-provider';
import { ProductsProvider } from '@/hooks/use-products';
import { LoadingProvider } from '@/hooks/use-loading';
import { LoadingOverlay } from '@/components/shared/loading-overlay';
import { AppInitializer } from '@/components/app-initializer';
import { OrdersProvider } from '@/hooks/use-orders';
import { DataSaverProvider } from '@/hooks/use-data-saver';
import { RequestsProvider } from '@/hooks/use-requests';
import { useIsMobile } from '@/hooks/use-mobile';
import { BottomNav } from '@/components/layout/bottom-nav';

// export const metadata: Metadata = {
//   title: 'Shop Za Africa - The African Digital City',
//   description: 'Your gateway to African commerce, services, and opportunities. Buy and sell goods, book services, hire talent, and connect across the continent.',
// };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const isDashboard = pathname.startsWith('/dashboard');
  const isAuthPage = ['/login', '/signup', '/welcome/profile', '/welcome/payouts', '/welcome/seller-category', '/account-frozen'].some(p => pathname.startsWith(p));


  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>Shop Za Africa - The African Digital City</title>
        <meta name="description" content="Your gateway to African commerce, services, and opportunities. Buy and sell goods, book services, hire talent, and connect across the continent." />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&family=Space+Grotesk:wght@300..700&display=swap"
          rel="stylesheet"
        />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#FFA500" />
      </head>
      <body className="font-body antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <LoadingProvider>
            <AuthProvider>
                <RequestsProvider>
                  <ProductsProvider>
                    <OrdersProvider>
                      <DataSaverProvider>
                        <CartProvider>
                          <WishlistProvider>
                            <AppInitializer />
                            <div className="min-h-screen flex flex-col">
                              {!isDashboard && !isAuthPage && <Header />}
                              <main className="flex-grow">{children}</main>
                              {!isDashboard && !isAuthPage && <Footer />}
                            </div>
                            {isMobile && isDashboard && <BottomNav />}
                            <Toaster />
                            <LoadingOverlay />
                          </WishlistProvider>
                        </CartProvider>
                      </DataSaverProvider>
                    </OrdersProvider>
                  </ProductsProvider>
                </RequestsProvider>
            </AuthProvider>
          </LoadingProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
