// src/app/(dashboard)/page.tsx
'use client';

import React from 'react';
import { Activity, BatteryCharging, FileStack, Settings, Zap } from 'lucide-react';
import { ProductionCalendar } from '@/components/StyleTheme-UI/Dashboard-UI/ProductionCalendar';
import { NotesAppWidget } from '@/components/StyleTheme-UI/Dashboard-UI/NotesAppWidget';
import { useAuth } from '@/providers/auth-provider';
import { DashboardLegendasWidget } from '@/components/StyleTheme-UI/Dashboard-UI/DashboardLegendasWidget';
import { BentoCard } from '@/components/StyleTheme-UI/Layout-UI/BentoCard';
import { TitleModal } from '@/components/StyleTheme-UI/Layout-UI/TitleModal';

export default function DashboardPage() {
  const { user, userProfile } = useAuth();

  return (
    <>
      {/* 1. Header da Página */}
      
      <TitleModal
        title={
          <>
           Welcome to Studio V4
          </>
        }
        rightContent={
          <div className="flex items-center w-full sm:w-auto">
        
          </div>
        }
      />

      <div className="flex flex-col xl:flex-row gap-6 md:gap-8 pb-10 pt-6 md:pt-6 px-4 md:px-8 animate-fade-in text-white relative z-10 w-full">
        
        {/* Esquerda: Conteúdo Principal */}
        <div className="flex-1 min-w-0 space-y-6 md:space-y-8">
          
          {/* 2. Bento Grid Principal Ajustado */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 md:gap-4 auto-rows-min">
          
          {/* Dashboard Legendas Widget */}
          <BentoCard colSpan={3}>
            <DashboardLegendasWidget />
          </BentoCard>

          {/* Tarefas e Notas */}
          <BentoCard colSpan={1}>
             <NotesAppWidget />
          </BentoCard>
          
        </div>
      </div>

      {/* Direita: Agenda Widget Fixo */}
      <div className="w-full xl:w-[240px] 2xl:w-[260px] shrink-0 ml-auto">
        <div className="xl:sticky xl:top-8 flex flex-col gap-4">
           <ProductionCalendar />
        </div>
      </div>

    </div>
    </>
  );
}
