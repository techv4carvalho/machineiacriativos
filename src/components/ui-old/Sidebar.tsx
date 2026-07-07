// src/components/layout/Sidebar.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { auth } from "@/lib/firebase/firebaseConfig";
import {
  LogOut,
  User,
  LayoutList,
  PanelTop,
  Monitor,
  UserCircle,
  Fingerprint,
  SquareArrowRight,
  Loader,
  CalendarHeart,
  CalendarCheck2,
  FolderCog,
  PenTool,
  CalendarCheck,
  CalendarArrowUp,
  ImagePlay,
  ImagePlus
} from "lucide-react";



const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: Loader },
  { label: "Perfil Cliente", href: "/dashboard/partners", icon: Fingerprint },
  { label: "Briefing Marca", href: "/dashboard/brands", icon: PanelTop },
  { label: "Studio Conteúdo", href: "/dashboard/studio", icon: LayoutList },
  { label: "Studio Criativo", href: "/dashboard/creative", icon: ImagePlus },
  { label: "Studio Publicação", href: "/dashboard/legendas", icon: PenTool },
  { label: "Calendário Editorial", href: "/dashboard/editorial", icon: CalendarArrowUp },
  { label: "Preview Cliente", href: "/dashboard/projects/previews", icon: CalendarCheck2 },
  { label: "Meus Favoritos", href: "/dashboard/projects/drafts", icon: CalendarHeart },
  { label: "Meu Perfil", href: "/dashboard/profile", icon: UserCircle },
];

const adminNavItem = { label: "Admin", href: "/admin/dashboard", icon: SquareArrowRight };

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter(); // Changed: Import useRouter from next/navigation (already imported in file)
  const { userProfile } = useAuth();


  // Helper to get plan limits (mocked for now, could be in a config file)
  const getPlanLimits = (plan: string) => {
    switch (plan) {
      case 'adm': return { brands: 1000, credits: 9999 };
      default: return { brands: 10, credits: 100 };
    }
  };

  const limits = getPlanLimits(userProfile?.plan || 'free');
  const planName = userProfile?.plan ? userProfile.plan.charAt(0).toUpperCase() + userProfile.plan.slice(1) : 'Free';

  return (
      <aside
        className={`
        w-[72px] md:w-64 fixed inset-y-0 left-0 z-30 bg-white/5 backdrop-blur-2xl flex flex-col transition-transform duration-300 border-r border-white/10 shadow-2xl
        translate-x-0
      `}
      >
        {/* Logo Area */}
        <div className="h-16 flex items-center justify-center md:justify-start md:px-6 gap-3 mb-6">
          <div className="relative w-8 h-8 flex-shrink-0">
             <Image src="/logo.png" alt="v4-logo" fill sizes="(max-width: 768px) 32px, 40px" className="object-contain" />
          </div>
          <span className="text-xl font-medium text-white tracking-tight hidden md:block">V4 Studio</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 md:px-4 space-y-2 overflow-y-auto scrollbar-hide">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <div key={item.href}>
                 <Link
                  href={item.href}
                  className={`flex items-center justify-center md:justify-start gap-3 px-2 md:px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${
                    isActive
                      ? "bg-brand-gradient text-white"
                      : "text-gray-400 hover:text-white hover:bg-brand-gradient"
                  }`}
                  title={item.label} 
                >
                  <item.icon
                    className={`w-5 h-5 flex-shrink-0 ${
                      isActive ? "text-white" : "text-gray-400 group-hover:text-white"
                    }`}
                  />
                  <span className="hidden md:block">{item.label}</span>
                </Link>
              </div>
            );
          })}

          {/* Conditional Admin Menu */}
          {userProfile?.access_level === 'adm_master' && (
            <div className="pt-4 mt-4 border-t border-white/10">
               <Link
                href={adminNavItem.href}
                className={`flex items-center justify-center md:justify-start gap-3 px-2 md:px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${
                  pathname.startsWith('/admin')
                    ? "bg-brand-gradient text-white"
                    : "text-gray-400 hover:text-white hover:bg-brand-gradient"
                }`}
                title={adminNavItem.label} 
              >
                <adminNavItem.icon className="w-5 h-5 flex-shrink-0" />
                <span className="hidden md:block">{adminNavItem.label}</span>
              </Link>
            </div>
          )}
        </nav>

        {/* Footer / Plan Status */}
        <div className="p-2 md:p-4 pb-8 mt-auto">
          {/* Plan Card (Desktop Only) */}
          <div className="hidden md:block bg-white/5 backdrop-blur-lg rounded-xl p-3 border border-white/10 shadow-lg">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-brand-red/10 flex items-center justify-center border border-brand-black/20">
                       <User className="w-4 h-4 text-color-icon" />
                    </div>
                    <div>
                       <p className="text-[10px] font-bold text-white uppercase tracking-wider opacity-60">Status</p>
                       <p className="text-sm font-semibold text-white">
                        {userProfile?.access_level === 'adm_master' ? 'Master' : 
                         (userProfile?.access_level === 'squad_adm' || userProfile?.role === 'head') ? 'Head' : 'User'}
                       </p>
                    </div>
                </div>
                <span className="text-[10px] font-bold bg-brand-gradient text-white px-2 py-0.5 rounded-full uppercase shadow-sm">
                  {userProfile?.plan || 'Free'}
                </span>
             </div>
             
             <div className="border-t border-white/10 my-2"></div>

             <Link 
               href="https://wa.me/5521980589875" 
               target="_blank"
               className="block text-xs font-medium text-center text-gray-400 hover:text-white transition-colors pt-1"
             >
               Suporte
             </Link>
          </div>

           {/* Mobile Footer (Icon Only) */}
           <div className="md:hidden flex flex-col items-center gap-4 mb-4">
                <Link href="/dashboard/profile" className="w-8 h-8 rounded-lg bg-brand-red/10 flex items-center justify-center border border-brand-black/20">
                     <User className="w-4 h-4 text-color-icon" />
                </Link>
           </div>


          <div className="mt-4 flex flex-col gap-2">
             <Link 
               href="https://docs.google.com/forms/d/e/1FAIpQLSeObxkmBZeFhkjY4rqXBfH--mAovpuDtua6EKYn3QbE2oCrwA/viewform" 
               target="_blank"
               className="hidden md:block text-xs font-medium text-center text-white hover:text-brand-red transition-colors py-2"
             >
               Sugestões?
             </Link>
             
             <button 
                onClick={async () => {
                  try {
                    await auth.signOut();
                    router.push('/login');
                  } catch (error) {
                    console.error("Logout failed:", error);
                  }
                }}
                className="flex items-center gap-2 justify-center py-2 text-xs font-medium text-gray-400 hover:text-red-400 transition-colors w-full"
              >
                <LogOut className="w-4 h-4 md:w-3.5 md:h-3.5" />
                <span className="hidden md:inline">Sair da conta</span>
              </button>
          </div>
        </div>
      </aside>
  );
}
