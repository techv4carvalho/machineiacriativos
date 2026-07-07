"use client";

import React, { useState } from "react";
import { AdminSidebarPremium } from "@/components/StyleTheme-UI/Admin-UI/AdminSidebarPremium";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/firebaseConfig";
import Image from "next/image";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Redirect logic
  React.useEffect(() => {
    if (isLoading) return;

    if (!user) {
      if (pathname !== "/admin/login" && pathname !== "/admin/register-master") {
        router.push("/admin/login");
      }
      return;
    }

    const checkAdmin = async () => {
      const userEmail = user.email?.toLowerCase();
      if (!userEmail) {
        router.push("/");
        return;
      }

      const adminDoc = await getDoc(doc(db, "access-admin", userEmail));
      
      if (adminDoc.exists()) {
        setIsAdmin(true);
        if (pathname === "/admin/login") {
          router.push("/admin/dashboard");
        }
      } else {
        router.push("/");
      }
    };

    checkAdmin();
  }, [user, isLoading, pathname, router]);

  if (pathname === "/admin/login" || pathname === "/admin/register-master") {
    return <>{children}</>;
  }

  if (isLoading || (user && isAdmin === null && pathname !== "/admin/login" && pathname !== "/admin/register-master")) {
    return <div className="flex h-screen items-center justify-center bg-[#050505] text-white font-bold tracking-widest uppercase text-xs animate-pulse">Validando Acesso Seguro...</div>;
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#050505]/80 flex flex-col md:flex-row relative z-0">
      
      {/* Premium Background Image */}
      <div className="fixed inset-0 z-[-1] pointer-events-none">
        <Image 
          src="/bg-premium-adm.png" 
          alt="Premium Admin Background"
          fill
          priority
          className="object-cover opacity-50 mix-blend-screen"
        />
        {/* Dark overlay base to keep high contrast for the Glassmorphism UI */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#050505]/80 via-[#050505]/60 to-[#050505]/80" />
      </div>

      <AdminSidebarPremium />

      <div className="flex-1 md:ml-64 flex flex-col min-h-screen transition-all duration-300">
        <main className="flex-1 p-4 md:p-10 lg:p-12 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}

