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
    <header className="h-16 md:h-20 bg-white border-b border-gray-100 flex items-center justify-between px-4 md:px-8 sticky top-0 z-50">
      {/* Left: Placeholder for potential future breadcrumbs or mobile triggers */}
      <div className="flex items-center">
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 md:gap-4">
        <div className="relative hidden md:block">
            <Search className="w-4 h-4 absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
                type="text" 
                placeholder="Buscar projeto..." 
                className="pl-10 pr-4 py-2 md:py-2.5 text-sm md:text-base border border-gray-200 rounded-xl focus:outline-none focus:ring-0 focus:ring-brand-red/10 focus:border-brand-red/30 w-64 md:w-80 transition-all bg-gray-50/50"
            />
        </div>
        <button className="relative p-2 text-gray-400 hover:text-brand-red hover:bg-brand-red/5 rounded-xl transition-all">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-brand-red rounded-full border-2 border-white shadow-sm"></span>
        </button>
      </div>
    </header>
  );
}
