"use client";

import React from "react";
import { AdminProductionCalendar } from "@/components/StyleTheme-UI/Admin-UI/AdminProductionCalendar";
import { AdminNotesAppWidget } from "@/components/StyleTheme-UI/Admin-UI/AdminNotesAppWidget";
import { AdminTrendsWidget } from "@/components/StyleTheme-UI/Admin-UI/AdminTrendsWidget";
import { AdminHeaderMetrics } from "@/components/StyleTheme-UI/Admin-UI/AdminHeaderMetrics";
import { BentoCard } from "@/components/StyleTheme-UI/Layout-UI/BentoCard";

export default function AdminDashboard() {
  return (
    <div className="space-y-6 md:space-y-8 pb-12 animate-fade-in p-2 md:p-6 text-white relative z-10 w-full font-sans">
      
      {/* 1. Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-transparent p-2 md:p-4">
        <div className="text-left">
          <h1 className="text-2xl md:text-4xl font-semibold font-title text-white drop-shadow-md">
            Central Studio V4 <span className="text-brand-red-dark">✦</span>
          </h1>
          <p className="text-gray-400 font-sans font-normal mt-2 text-sm md:text-base drop-shadow-md">
            Visão geral do ecossistema V4 Studio. Monitore métricas, usuários e atividades.
          </p>
        </div>
        
        {/* Métricas no Header (Igual ao user dashboard) */}
        <AdminHeaderMetrics />
      </div>

      {/* 2. Bento Grid Principal */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6 auto-rows-min">
        
        {/* Top Row: Notas e Trends */}
        <BentoCard colSpan={2}>
           <AdminNotesAppWidget />
        </BentoCard>

        <BentoCard colSpan={2}>
           <AdminTrendsWidget />
        </BentoCard>

        {/* Second Row: Calendar e Card Vazio */}
        <BentoCard colSpan={2}>
           <AdminProductionCalendar />
        </BentoCard>

        <BentoCard colSpan={2} className="border-dashed border-white/5 bg-transparent flex items-center justify-center min-h-[300px]">
           <div className="opacity-20 flex flex-col items-center justify-center gap-2">
             <div className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center">
               <span className="text-white text-xs">+</span>
             </div>
             <span className="text-xs uppercase tracking-widest font-semibold text-white">Novo Widget</span>
           </div>
        </BentoCard>

      </div>
    </div>
  );
}
