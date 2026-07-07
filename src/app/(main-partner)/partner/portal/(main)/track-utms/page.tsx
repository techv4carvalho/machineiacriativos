"use client";

import React from "react";
import { LineChart, ExternalLink } from "lucide-react";

export default function PartnerTrackUTMsPage() {
  return (
    <div className="space-y-4 md:space-y-8 max-w-6xl">
      <div>
        <h1 className="text-xl md:text-3xl font-bold font-title text-gray-900 flex items-center gap-2">
          <LineChart className="w-6 h-6 md:w-8 md:h-8 text-brand-red mb-1" />
          Performance e Leads
        </h1>
        <p className="text-gray-400 font-sans text-xs md:text-base mt-1.5 md:mt-2">
          Acompanhe os resultados das campanhas ativas e leads captados via UTMs.
        </p>
      </div>

      {/* Sheets Integration Status */}
      <div className="bg-white p-8 md:p-16 rounded-2xl md:rounded-[2rem] shadow-xl shadow-gray-200/50 border border-gray-100 text-center relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-full h-1 bg-gray-50" />
        
        <div className="w-20 h-20 md:w-24 md:h-24 bg-black-50 text-brand-red rounded-2xl md:rounded-3xl flex items-center justify-center mx-auto mb-6 md:mb-8 shadow-xl shadow-red-50 group-hover:scale-110 transition-transform duration-500">
          <LineChart className="w-10 h-10 md:w-12 md:h-12" />
        </div>
        
        <h3 className="text-lg md:text-2xl font-bold text-gray-900 mb-3 md:mb-4">Painel de Performance em Setup</h3>
        <p className="text-gray-400 font-sans text-sm md:text-base max-w-xl mx-auto mb-8 md:mb-10 leading-relaxed font-medium">
          A integração com a planilha de captação (Google Sheets) está sendo configurada pelo seu <span className="text-brand-red font-bold">Estrategista V4</span>. Em breve, os dados espelhados aparecerão aqui em tempo real.
        </p>
        
        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
          <button disabled className="w-full md:w-auto px-8 py-3 md:py-4 bg-gray-50 text-gray-300 font-bold rounded-xl md:rounded-2xl inline-flex items-center justify-center gap-2 cursor-not-allowed border border-gray-100">
             <ExternalLink className="w-4 h-4 md:w-5 md:h-5" />
             Acessar Planilha Master
          </button>
          <span className="text-[10px] md:text-xs font-bold text-gray-300 uppercase tracking-widest">Aguardando Conexão</span>
        </div>
      </div>
    </div>
  );
}
