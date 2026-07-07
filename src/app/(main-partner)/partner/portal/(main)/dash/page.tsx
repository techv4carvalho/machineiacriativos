"use client";

import React from "react";
import { LayoutDashboard } from "lucide-react";

export default function PartnerDashPage() {
  return (
    <div className="space-y-4 md:space-y-6 max-w-6xl">
      <div>
        <h1 className="text-xl md:text-3xl font-bold font-title text-gray-900 flex items-center gap-2">
          <LayoutDashboard className="w-6 h-6 md:w-8 md:h-8 text-brand-red mb-1" />
          Visão Geral
        </h1>
        <p className="text-gray-400 font-sans text-xs md:text-base mt-1.5 md:mt-2">
          Acompanhe o status do seu projeto e entregas pendentes.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="bg-white p-6 md:p-8 rounded-2xl md:rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 group hover:border-red-100 transition-all duration-300">
          <h3 className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wide mb-2 md:mb-3">Mídia Pendente</h3>
          <p className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">5 <span className="text-xs md:text-sm text-gray-400 font-medium tracking-normal ml-1">posts aguardando</span></p>
          <div className="mt-4 md:mt-6 pt-4 md:pt-6 border-t border-gray-50">
             <button className="text-xs md:text-sm text-brand-red font-bold hover:underline transition-all">Ver publicações &rarr;</button>
          </div>
        </div>

        <div className="bg-white p-6 md:p-8 rounded-2xl md:rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 group hover:border-red-100 transition-all duration-300">
          <h3 className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wide mb-2 md:mb-3">Total de Leads</h3>
          <p className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">142 <span className="text-xs md:text-sm text-gray-400 font-medium tracking-normal ml-1">este mês</span></p>
          <div className="mt-4 md:mt-6 pt-4 md:pt-6 border-t border-gray-50">
             <button className="text-xs md:text-sm text-brand-red font-bold hover:underline transition-all">Ver performance &rarr;</button>
          </div>
        </div>

        <div className="bg-white p-6 md:p-8 rounded-2xl md:rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 group hover:border-red-100 transition-all duration-300">
          <h3 className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wide mb-2 md:mb-3">Status do Contrato</h3>
          <div className="flex items-center gap-2 mt-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <p className="text-base md:text-lg font-bold text-green-600 uppercase tracking-widest">Ativo</p>
          </div>
        </div>
      </div>
    </div>
  );
}
