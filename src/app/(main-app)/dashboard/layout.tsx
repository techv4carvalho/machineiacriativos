// src/app/dashboard/layout.tsx
"use client";

import React, { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { SidebarPremium } from "@/components/StyleTheme-UI/Layout-UI/SidebarPremium";
import { Header } from "@/components/ui-old/Header";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, userProfile, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push("/");
      }
    }
  }, [user, userProfile, isLoading, router, pathname]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-transparent">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-red"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="h-screen flex overflow-hidden text-text-primary bg-black relative">
      
      {/* Background Premium Dark Mode */}
      <div className="theme-bg-container absolute inset-0 overflow-hidden pointer-events-none z-0 bg-black">
      </div>

      <SidebarPremium />

      <main className="flex-1 ml-[50px] md:ml-[66px] flex flex-col h-full min-w-0 transition-all duration-300 overflow-hidden relative z-10">
        <div className="flex-1 overflow-y-auto overflow-x-hidden relative z-10">
          <div className="px-4 pb-4 md:px-8 md:pb-8">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
