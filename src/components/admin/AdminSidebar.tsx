// src/components/admin/AdminSidebar.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { auth } from "@/lib/firebase/firebaseConfig";
import { useAuth } from "@/providers/auth-provider";
import {
  LayoutDashboard,
  LogOut,
  Database,
  Users,
  Briefcase,
  UserCircle,
  Plug,
  LayoutGrid,
  SquareArrowRight
} from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Squads", href: "/admin/squads", icon: LayoutGrid },
  { label: "Colaborador", href: "/admin/collaborator", icon: Users },
  { label: "Cliente", href: "/admin/partner", icon: Briefcase },
  { label: "Perfil", href: "/admin/profile", icon: UserCircle },
  { label: "Integração", href: "/admin/integration-config", icon: Plug },
];

interface AdminSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function AdminSidebar({ isOpen = false, onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const { userProfile } = useAuth();

  // Get first name from user profile
  const fullName = userProfile?.name || userProfile?.nome || userProfile?.name_user || userProfile?.firstName || "Admin";
  const firstName = fullName.split(" ")[0];

  return (
    <>
      {/* Backdrop for Mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden animate-in fade-in duration-300"
          onClick={onClose}
        />
      )}

      <aside
        className={`
        fixed left-0 top-0 h-screen bg-[#050505] border-r border-white/5 flex flex-col z-50 transition-all duration-500
        w-72 md:w-64
        ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
      `}
      >
        {/* Logo Area */}
        <div className="h-16 flex items-center justify-center md:justify-start md:px-6 gap-3 mb-6 mt-4">
          <div className="relative w-8 h-8 flex-shrink-0">
             <Image src="/logo.png" alt="v4-logo" fill sizes="(max-width: 768px) 32px, 40px" className="object-contain" />
          </div>
          <span className="text-xl font-medium text-white tracking-tight hidden md:block">V4 Studio</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto scrollbar-hide">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => onClose?.()}
                className={`group flex items-center justify-between px-4 py-4 text-sm font-semibold rounded-xl transition-all duration-300 ${
                  isActive
                    ? "bg-brand-gradient-admin text-white shadow-xl shadow-black/50 border border-white/10"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
                title={item.label}
              >
                <div className="flex items-center gap-3">
                  <item.icon
                    className={`w-6 h-6 flex-shrink-0 transition-colors ${
                      isActive
                        ? "text-white"
                        : "text-gray-400 group-hover:text-color-icon"
                    }`}
                  />
                  <span className="tracking-wide">{item.label}</span>
                </div>
              </Link>
            );
          })}

          {/* Link de retorno ao App (Cross-Navigation) */}
          <div className="pt-4 mt-4 border-t border-white/5">
             <Link
                href="/dashboard"
                onClick={() => onClose?.()}
                className="flex items-center justify-center md:justify-start gap-3 px-2 md:px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 text-gray-400 hover:text-white hover:bg-brand-gradient"
                title="Voltar ao Studio"
              >
                <SquareArrowRight className="w-5 h-5 flex-shrink-0" />
                <span className="hidden md:block">Studio App</span>
              </Link>
          </div>
        </nav>

        <div className="p-4 pb-10 mt-auto">
          {/* User Status Card */}
          <div className="bg-white/5 rounded-xl p-4 border border-white/5 shadow-inner">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-black flex items-center justify-center border border-white/5">
                       <UserCircle className="w-5 h-5 text-color-icon" />
                    </div>
                    <div>
                       <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.2em]">Sessão</p>
                       <p className="text-sm font-medium text-white truncate max-w-[100px]">
                        {firstName}
                       </p>
                    </div>
                </div>
                <span className="text-[9px] font-medium bg-brand-gradient-admin text-white px-2 py-1 rounded-lg uppercase shadow-lg border border-white/10">
                  {userProfile?.access_level === 'adm_master' ? 'Master' : 'Head'}
                </span>
             </div>
             
             <div className="border-t border-white/5 my-3"></div>

             <Link 
               href="/admin/profile" 
               onClick={() => onClose?.()}
               className="block text-[10px] font-semibold text-center text-gray-400 hover:text-brand-red transition-all pt-1 uppercase tracking-[0.2em]"
             >
               Gerenciar Perfil
             </Link>
          </div>

          <div className="mt-6 flex flex-col gap-2">
             <button
                onClick={() => auth.signOut()}
                className="flex items-center gap-2 justify-center py-2 text-[10px] font-semibold text-gray-600 hover:text-red-500 transition-colors w-full uppercase tracking-widest"
              >
                <LogOut className="w-4 h-4" />
                Sair da conta
              </button>
          </div>
        </div>
      </aside>
    </>
  );
}
