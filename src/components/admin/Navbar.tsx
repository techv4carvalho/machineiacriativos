"use client";

import { Bell, Search, ChevronRight, Menu } from "lucide-react";
import { usePathname } from "next/navigation";

interface HeaderProps {
  onMenuClick?: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const pathname = usePathname();
  // Lógica simples para breadcrumb visual
  const paths = pathname.split('/').filter(Boolean);

  return (
    <header className="h-20 md:h-24 bg-white/80 backdrop-blur-md flex items-center justify-between px-4 md:px-8 sticky top-0 z-50 border-b border-gray-50">
      {/* Left: Mobile Menu Trigger (Breadcrumbs removed) - REMOVED FIXED SIDEBAR */}
      <div className="flex items-center gap-4">
        {onMenuClick && (
          <button 
            onClick={onMenuClick}
            className="md:hidden p-2.5 text-gray-400 hover:bg-black-50 hover:text-brand-red rounded-xl transition-all"
          >
            <Menu className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3 md:gap-4">
        <div className="relative hidden md:block group">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-red transition-colors" />
            <input 
                type="text" 
                placeholder="Buscar parceiro ou squad..." 
                className="pl-11 pr-4 py-2.5 text-sm border border-gray-100 rounded-xl md:rounded-2xl focus:outline-none focus:ring-4 focus:ring-brand-red/5 focus:border-brand-red w-64 md:w-80 transition-all bg-gray-50/50"
            />
        </div>
        <button className="relative p-2.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-xl transition-all">
          <Bell className="w-5 h-5" />
          <span className="absolute top-3 right-3 w-2 h-2 bg-brand-red rounded-full border-2 border-white shadow-sm"></span>
        </button>
      </div>
    </header>
  );
}
