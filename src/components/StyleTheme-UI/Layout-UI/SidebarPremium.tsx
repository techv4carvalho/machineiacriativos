//src\components\themeStyle\SidebarPremium.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { auth } from "@/lib/firebase/firebaseConfig";
import {
  Power,
  LayoutList,
  Fingerprint,
  Loader,
  ImagePlus,
  UserCircle,
  ArrowRightLeft,
  CopyPlus,
  UserRoundPlus,
  Settings,
  FolderHeart,
  FolderPlus,
  FoldersIcon,
  FolderSearch,
  FileSliders,
  Grid2X2Plus,
  Palette,
  Image,
  Cog,
  FolderClosed,
  ClipboardList,
  PenTool
} from "lucide-react";

const navItems = [
  { id: "dashboard", label: "Dashboard", href: "/dashboard", icon: Loader },
  { id: "partners", label: "Projetos & Briefing Marca", href: "/dashboard/partners", icon: FolderClosed },
  { id: "studio", label: "Studio Conteúdo", href: "/dashboard/studio", icon: PenTool },
  { id: "creative", label: "Studio Criativo", href: "/dashboard/creative", icon: Image },
  { id: "profile", label: "Meu Perfil", href: "/dashboard/profile", icon: UserCircle },
];

export function SidebarPremium() {
  const pathname = usePathname();
  const router = useRouter();
  const { userProfile } = useAuth();
  const [isMouseOverMenu, setIsMouseOverMenu] = useState(false);

  const allItems = [...navItems];

  const getSelectedIndex = () => {
    return allItems.findIndex((item) => pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href)));
  };

  const selectedIndex = getSelectedIndex();
  const hasSelection = selectedIndex !== -1;

  return (
    <aside className="fixed inset-y-0 left-0 z-[9999] flex flex-col justify-between w-[50px] md:w-[66px] py-6 md:py-8 mt-12 bg-black/80 backdrop-blur-3xl border-r border-white/5 h-screen">
      {/* Top Section */}
      <div className="flex flex-col items-center gap-6 md:gap-10 w-full">
        
        {/* Nav Items */}
        <div className="flex flex-col gap-3 md:gap-5 w-full items-center">
          {allItems.map((item) => {
            const IconComponent = item.icon;
            const isSelected = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.id}
                href={item.href}
                className={`
                  w-8 h-8 md:w-12 md:h-12 rounded-full md:rounded-[20px] flex items-center justify-center transition-all duration-300
                  ${isSelected 
                    ? "bg-white/10 text-white/60 shadow-[inset_0px_3px_6px_rgba(0,0,0,0.4)] scale-95" 
                    : "text-white/40 hover:text-white/60 hover:bg-white/5 hover:scale-105"
                  }
                `}
                title={item.label}
              >
                <IconComponent className="w-5 h-5 md:w-[26px] md:h-[26px]" strokeWidth={isSelected ? 2.5 : 2} />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Footer actions */}
      <div className="flex flex-col items-center gap-4 md:gap-5 w-full border-t border-white/10 pt-4">
        
        {/* Admin Switcher */}
        {userProfile?.access_level === 'adm_master' && (
          <Link 
            href="/admin/dashboard" 
            className="w-8 h-8 md:w-12 md:h-12 rounded-full md:rounded-[20px] flex items-center justify-center text-white/40 hover:text-white hover:bg-white/5 transition-all hover:scale-105"
            title="Admin"
          >
            <ArrowRightLeft className="w-5 h-5 md:w-[26px] md:h-[26px]" strokeWidth={2} />
          </Link>
        )}

        {/* Logout */}
        <button
          onClick={async () => {
            try {
              await auth.signOut();
              router.push('/login');
            } catch (error) {
              console.error("Logout failed:", error);
            }
          }}
          className="w-10 h-10 md:w-14 md:h-14 rounded-full md:rounded-[20px] mb-12 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/5 transition-all hover:scale-105"
          title="Sair"
        >
          <Power className="w-5 h-5 md:w-[26px] md:h-[26px]" strokeWidth={2} />
        </button>
      </div>
    </aside>
  );
}
