"use client";

import React from "react";
import Image from "next/image";
import { Menu, X, Bell, Shield, User as UserIcon } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";

interface PremiumAdminNavbarProps {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
}

export const PremiumAdminNavbar: React.FC<PremiumAdminNavbarProps> = ({
  isSidebarOpen,
  toggleSidebar,
}) => {
  const { user } = useAuth();

  return (
    <div className="w-full h-16 md:h-20 bg-[#050505]/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-4 md:px-10 sticky top-0 z-40 transition-all">
      {/* Left side: Logo & Mobile Toggle */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="md:hidden p-2 text-gray-400 hover:text-white transition-colors rounded-md hover:bg-white/5"
        >
          {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
        
        {/* Logo / Brand (Visible more clearly on mobile if sidebar is hidden) */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center border border-brand-red-dark/30 bg-brand-red-dark/10 shadow-[0_0_10px_rgba(97,18,8,0.2)]">
            <span className="text-brand-red-dark text-lg font-black italic tracking-tighter">
              V
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-white text-sm font-bold tracking-tight leading-none">
              V4 Studio
            </span>
            <span className="text-brand-red-dark text-[9px] uppercase tracking-widest font-bold leading-none mt-1">
              Admin Master
            </span>
          </div>
        </div>
      </div>

      {/* Right side: Actions & Profile */}
      <div className="flex items-center gap-3 md:gap-5">
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#151515] border border-white/5 shadow-[2px_2px_4px_#0a0a0a,-2px_-2px_4px_#222222]">
           <Shield className="w-3.5 h-3.5 text-brand-red-dark" />
           <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
             Security Active
           </span>
        </div>

        <button className="p-2 text-gray-400 hover:text-brand-red-dark transition-colors relative group rounded-md hover:bg-white/5">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-red-dark rounded-full border border-[#050505] shadow-[0_0_5px_rgba(97,18,8,0.5)]"></span>
        </button>

        <div className="h-6 w-[1px] bg-white/10 mx-1 hidden md:block"></div>

        <div className="flex items-center gap-3 cursor-pointer group">
          <div className="hidden md:flex flex-col text-right">
            <span className="text-white text-xs font-semibold group-hover:text-brand-red-dark transition-colors">
              {user?.displayName || "Administrador"}
            </span>
            <span className="text-gray-400 text-[10px] uppercase tracking-widest">
              Master
            </span>
          </div>
          <div className="w-9 h-9 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 group-hover:border-brand-red-dark/50 group-hover:text-brand-red-dark transition-all">
            {user?.photoURL ? (
              <Image src={user.photoURL} alt="Profile" width={36} height={36} className="w-full h-full rounded-md object-cover" />
            ) : (
              <UserIcon className="w-4 h-4" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
