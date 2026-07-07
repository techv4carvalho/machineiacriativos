"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { auth } from "@/lib/firebase/firebaseConfig";
import {
  LogOut,
  User,
  LayoutDashboard,
  Users,
  Briefcase,
  UserCircle,
  Plug,
  LayoutGrid,
  ArrowBigRightDashIcon
} from "lucide-react";

const navItems = [
  { id: "dashboard", label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { id: "squads", label: "Squads", href: "/admin/squads", icon: LayoutGrid },
  { id: "collaborator", label: "Colaborador", href: "/admin/collaborator", icon: Users },
  { id: "partner", label: "Cliente", href: "/admin/partner", icon: Briefcase },
  { id: "profile", label: "Perfil", href: "/admin/profile", icon: UserCircle },
];

const studioNavItem = { id: "studio", label: "Voltar ao Studio", href: "/dashboard", icon: ArrowBigRightDashIcon };

export function AdminSidebarPremium() {
  const pathname = usePathname();
  const router = useRouter();
  const { userProfile } = useAuth();
  const [isMouseOverMenu, setIsMouseOverMenu] = useState(false);

  // Combine items to calculate indicator index correctly
  const allItems = [...navItems, studioNavItem];

  const getSelectedIndex = () => {
    return allItems.findIndex((item) => pathname === item.href || (item.href !== "/admin/dashboard" && item.href !== "/dashboard" && pathname.startsWith(item.href)));
  };

  const selectedIndex = getSelectedIndex();
  const hasSelection = selectedIndex !== -1;

  return (
    <aside className="fixed inset-y-0 left-0 z-50 flex items-center justify-start pl-4 md:pl-6 pointer-events-none">
      <style>{`
        .sidebar-menu-container {
          --item-height: 48px; /* 40px item + 8px gap */
        }
        @media (min-width: 768px) {
          .sidebar-menu-container {
            --item-height: 56px; /* 48px item + 8px gap */
          }
        }
      `}</style>
      {/* Menú vertical */}
      <div
        className="relative flex flex-col bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl md:rounded-3xl p-2 md:p-3 shadow-xl overflow-visible pointer-events-auto h-auto max-h-[90vh]"
        onMouseEnter={() => setIsMouseOverMenu(true)}
        onMouseLeave={() => setIsMouseOverMenu(false)}
      >
        {/* The sliding indicator */}
        <div 
          className="relative flex-1 overflow-visible pt-0 sidebar-menu-container"
          style={{ '--selected-index': hasSelection ? selectedIndex : 0 } as React.CSSProperties}
        >
          <div
            className={`
              absolute left-[0px] w-10 h-10 md:w-12 md:h-12 bg-brand-red-dark rounded-xl
              transition-all duration-500 ease-out z-20 shadow-[0_0_15px_rgba(245,72,20,0.5)]
              ${hasSelection ? "opacity-100" : "opacity-0"}
            `}
            style={{
              transform: `translateY(calc(var(--selected-index) * var(--item-height)))`,
            }}
          ></div>

          {allItems.map((item) => {
            const IconComponent = item.icon;
            const isSelected = pathname === item.href || (item.href !== "/admin/dashboard" && item.href !== "/dashboard" && pathname.startsWith(item.href));

            return (
              <div key={item.id} className="relative flex items-center mb-2 last:mb-0">
                <Link
                  href={item.href}
                  className={`
                    relative w-10 h-10 md:w-12 md:h-12 rounded-xl transition-all duration-500 ease-out z-30
                    focus:outline-none focus:ring-0 focus:ring-brand-red-dark
                    transform hover:scale-105 flex items-center justify-center
                    ${isSelected ? `text-white bg-transparent` : "text-gray-400 hover:bg-white/10 hover:text-white"}
                  `}
                  title={item.label}
                >
                  <IconComponent className="w-5 h-5 md:w-6 md:h-6" />
                </Link>
              </div>
            );
          })}
        </div>

        {/* Footer actions */}
        <div className="mt-2 md:mt-4 pt-2 md:pt-4 border-t border-white/10 flex flex-col items-center gap-2 md:gap-3 relative z-30">
          {/* User Profile */}
          <div className="relative flex items-center w-full justify-center">
            <Link href="/admin/profile" className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-brand-red-dark/10 flex items-center justify-center border border-brand-red-dark/20 text-brand-red-dark hover:bg-brand-red-dark/20 transition-colors" title="Gerenciar Perfil">
              <User className="w-5 h-5 md:w-6 md:h-6" />
            </Link>
          </div>

          {/* Logout */}
          <div className="relative flex items-center w-full justify-center">
            <button
              onClick={async () => {
                try {
                  await auth.signOut();
                  router.push('/admin/login');
                } catch (error) {
                  console.error("Logout failed:", error);
                }
              }}
              className="text-gray-400 hover:text-brand-red-dark transition-colors rounded-xl hover:bg-white/5 w-10 h-10 md:w-12 md:h-12 flex items-center justify-center"
              title="Sair da conta"
            >
              <LogOut className="w-5 h-5 md:w-6 md:h-6" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
