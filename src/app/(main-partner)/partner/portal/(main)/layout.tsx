"use client";

import React, { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { auth } from "@/lib/firebase/firebaseConfig";
import Link from "next/link";
import { LayoutDashboard, LineChart, Image as ImageIcon, UserCircle, LogOut, ChevronDown } from "lucide-react";
import { PartnerProvider, usePartnerContext } from "@/providers/partner-provider";

function PortalInnerLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  
  const { activePartner, availableProjects, setActivePartnerId, loading } = usePartnerContext();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-400 font-medium">Autenticando acesso seguro...</div>;
  }

  const navItems = [
    { label: "Visão Geral", href: `/partner/portal/dash`, icon: LayoutDashboard },
    { label: "Performance", href: `/partner/portal/track-utms`, icon: LineChart },
    { label: "Aprovações", href: `/partner/portal/social-media`, icon: ImageIcon },
    { label: "Perfil Usuário", href: `/partner/portal/profile`, icon: UserCircle }
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Sidebar do Portal */}
      <aside className={`
        w-64 bg-white border-r border-gray-100 flex flex-col fixed left-0 top-0 h-screen z-30 transition-all duration-300
      `}>
        {/* Logo Area / Partner Name with Dropdown */}
        <div className="relative h-20 md:h-24 flex items-center px-6 md:px-8 border-b border-gray-50">
          {availableProjects.length > 1 ? (
            <div className="w-full">
              <button 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full flex items-center justify-between text-left group"
              >
                <span className="text-base md:text-lg font-bold text-gray-900 truncate tracking-tight group-hover:text-brand-red transition-colors">
                  {activePartner?.nome_empresa || "Selecione..."}
                </span>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`} />
              </button>
              
              {isDropdownOpen && (
                <div className="absolute top-[80px] left-4 right-4 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-200">
                  <div className="px-3 pb-2 mb-2 border-b border-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Meus Projetos
                  </div>
                  <div className="max-h-48 overflow-y-auto px-2 space-y-1">
                    {availableProjects.map(p => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setActivePartnerId(p.id);
                          setIsDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs font-bold rounded-lg transition-colors ${activePartner?.id === p.id ? "bg-brand-red text-white" : "text-gray-600 hover:bg-gray-50"}`}
                      >
                        {p.nome_empresa}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <span className="text-base md:text-lg font-bold text-gray-900 truncate tracking-tight">
              {activePartner?.nome_empresa || "Portal do Parceiro"}
            </span>
          )}
        </div>

        <nav className="flex-1 px-4 py-6 md:py-10 space-y-1.5 md:space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center gap-3 px-4 py-3.5 md:py-4 text-xs md:text-sm font-bold rounded-xl md:rounded-2xl transition-all duration-300 ${
                  isActive
                    ? "bg-brand-red text-white shadow-lg shadow-red-100"
                    : "text-gray-400 hover:bg-black-50 hover:text-brand-red"
                }`}
              >
                <item.icon className={`w-5 h-5 md:w-6 md:h-6 ${isActive ? "text-white" : "text-gray-400 group-hover:text-brand-red"}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 md:p-6 border-t border-gray-50">
          <button 
            onClick={() => { auth.signOut(); router.push('/partner/login'); }}
            className="flex items-center justify-center gap-2 px-4 py-3 text-xs md:text-sm font-bold text-gray-400 hover:text-red-600 transition-all w-full rounded-xl hover:bg-black-50"
          >
            <LogOut className="w-4 h-4 md:w-5 md:h-5" />
            Sair do Portal
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-4 md:p-8 lg:p-12">
        {children}
      </main>
    </div>
  );
}

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <PartnerProvider>
      <PortalInnerLayout>{children}</PortalInnerLayout>
    </PartnerProvider>
  );
}
