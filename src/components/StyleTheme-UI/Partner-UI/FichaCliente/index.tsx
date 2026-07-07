// src/app/(setup-app)/dashboard/partners/page.tsx

'use client';

import React, { useState } from 'react';
import { ProfileSidebar } from './CardProfile';
import { AboutSection } from './GuiaSobre';
import { ResumeSection } from './GeneratePositionCard';
import { PortfolioSection } from './GuiaConteudo';
import { StyleSection } from './GuiaStyle';
import { TimeSection } from './GuiaTime';
import { Fingerprint, Settings, UserRoundPlus, UserCheck, ClipboardList, Palette, LayoutGrid, CalendarHeart, Users, FileText, Cog } from 'lucide-react';

export interface FichaClienteProps {
  partner: any;
  brand?: any;
  initialTab?: 'about' | 'briefing' | 'style' | 'time' | 'content' | string;
}

export function FichaCliente({ partner, brand, initialTab = 'about' }: FichaClienteProps) {
  const [activeTab, setActiveTab] = useState<'about' | 'briefing' | 'style' | 'time' | 'content'>('about');

  React.useEffect(() => {
    if (initialTab === 'about' || initialTab === 'ficha') setActiveTab('about');
    else if (initialTab === 'briefing') setActiveTab('briefing');
    else if (initialTab === 'style') setActiveTab('style');
    else if (initialTab === 'time') setActiveTab('time');
    else if (initialTab === 'content' || initialTab === 'conteudo') setActiveTab('content');
    else setActiveTab('about');
  }, [initialTab]);

  const tabs = [
    { id: 'about', label: 'Cliente', icon: Settings },
    { id: 'briefing', label: 'Marca', icon: Settings },
    { id: 'style', label: 'Estilo', icon: Settings },
    { id: 'time', label: 'Colaboradores', icon: Settings }
  ] as const;

  if (!partner) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <p className="font-title text-gray-400">Nenhum Cliente Selecionado</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto flex flex-col lg:flex-row gap-6 lg:gap-10 relative">
      
      {/* Left Sidebar (Profile) */}
      <div className="w-full lg:w-80 flex-shrink-0">
        <div className="sticky top-0">
          <ProfileSidebar partner={partner} brand={brand} />
        </div>
      </div>

      {/* Right Content Area */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        
        {/* Navigation Tabs */}
        <div className="flex rounded-2xl bg-card-dark-glass border-b border-white/5 mb-6 overflow-x-auto custom-scrollbar gap-1 pt-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-5 py-3 text-sm font-title font-medium transition-all whitespace-nowrap rounded-lg border-b-2 ${
                  isActive
                    ? 'bg-white/5 text-white border-brand-red shadow-[0_-4px_10px_rgba(255,255,255,0.02)]'
                    : 'text-gray-400 border-transparent hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-gray-300' : 'text-gray-400'}`} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Dynamic Content */}
        <div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
          {activeTab === 'about' && <AboutSection partner={partner} brand={brand} />}
          {activeTab === 'briefing' && (
            <div className="flex flex-col gap-10">
              <ResumeSection partner={partner} brand={brand} />
            </div>
          )}
          {activeTab === 'style' && <StyleSection partner={partner} brand={brand} />}
          {activeTab === 'time' && <TimeSection partner={partner} brand={brand} />}
          {activeTab === 'content' && <PortfolioSection partner={partner} brand={brand} />}
        </div>
      </div>

    </div>
  );
}
