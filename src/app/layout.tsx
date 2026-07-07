// src/app/layout.tsx

import type { Metadata } from "next";
import { Inter, Montserrat, Poppins } from "next/font/google";
import "./globals.css";
import { Suspense } from 'react';
import GtmPageViewTracker from '@/providers/GtmPageViewTracker';
import UtmTracker from '@/providers/UtmTracker';
import { AuthProvider } from '@/providers/auth-provider';
import GTMProvider from '@/providers/GTMProvider';
import { Toaster } from 'sonner';

const inter = Inter({ subsets: ["latin"], variable: '--font-inter' });
const montserrat = Montserrat({ subsets: ["latin"], variable: '--font-montserrat', weight: ['300', '400', '500', '600', '700'] })

export const metadata: Metadata = {
  title: "V4 Studio | Social Media Design",
  description: "Crie seu conteúdo personalizado com IA",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-br" suppressHydrationWarning>
      <head>
        <GTMProvider />
      </head>
      <body 
        className={`${inter.variable} ${montserrat.variable} ${inter.variable} font-sans`}
        suppressHydrationWarning
      >
        {/* Envolvemos TODA a aplicação com o AuthProvider */}
        <AuthProvider>
          {children}
          <Toaster position="top-center" richColors />
          <Suspense fallback={null}>
            <GtmPageViewTracker />
            <UtmTracker />
          </Suspense>
        </AuthProvider>
      </body>
    </html>
  );
}
