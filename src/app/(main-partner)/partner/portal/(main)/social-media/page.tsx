"use client";

import React, { useState } from "react";
import { Image as ImageIcon, Check, MessageSquare, Save } from "lucide-react";

export default function PartnerSocialMediaPage() {
  const [feedback, setFeedback] = useState("");
  const [status, setStatus] = useState<"pending" | "approved" | "adjust">("pending");

  return (
    <div className="space-y-4 md:space-y-8 max-w-6xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl md:text-3xl font-bold font-title text-gray-900 flex items-center gap-2">
            <ImageIcon className="w-6 h-6 md:w-8 md:h-8 text-brand-red mb-1" />
            Aprovação de Conteúdos
          </h1>
          <p className="text-gray-400 font-sans text-xs md:text-base mt-1.5 md:mt-2">
            Cronograma Maio 2026 - <span className="font-bold text-gray-900">Lote 01</span>
          </p>
        </div>
        <button className="w-full md:w-auto flex items-center justify-center gap-2 px-8 py-3 md:py-4 bg-brand-red text-white font-bold rounded-xl md:rounded-2xl hover:bg-red-700 transition-all shadow-xl shadow-red-100 active:scale-95">
          <Save className="w-4 h-4 md:w-5 md:h-5" />
          Enviar Avaliação Final
        </button>
      </div>

      {/* Post Approval List */}
      <div className="space-y-6 md:space-y-8">
        {/* Post Card */}
        <div className="bg-white rounded-2xl md:rounded-[2rem] shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden flex flex-col lg:flex-row">
          {/* Visual Preview */}
          <div className="w-full lg:w-[400px] bg-gray-50 min-h-[300px] lg:min-h-[500px] flex items-center justify-center border-r border-gray-50 relative group">
             <ImageIcon className="w-12 h-12 text-gray-200 group-hover:scale-110 transition-transform duration-500" />
             <div className="absolute top-4 left-4">
                <span className="text-[10px] font-bold bg-white/90 backdrop-blur-sm text-gray-900 px-3 py-1.5 rounded-full shadow-sm border border-gray-100">PREVIEW ARQUIVO</span>
             </div>
          </div>
          
          {/* Content & Feedback */}
          <div className="flex-1 p-6 md:p-10 flex flex-col">
            <div className="flex justify-between items-center mb-6 md:mb-8">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                <span className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-widest">Data Programada</span>
              </div>
              <span className="text-[10px] md:text-xs font-bold bg-blue-50 text-blue-700 px-3 py-1.5 rounded-xl border border-blue-100">15/05/2026</span>
            </div>
            
            <div className="flex-1 space-y-4 md:space-y-6">
              <div>
                <h4 className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 md:mb-4">Legenda / Copywriting</h4>
                <div className="bg-gray-50/50 rounded-2xl p-4 md:p-6 border border-gray-50">
                  <p className="text-sm md:text-base text-gray-700 leading-relaxed whitespace-pre-wrap font-medium">
                    Você sabia que a V4 Company pode transformar seu negócio? 🚀{"\n\n"}
                    Descubra como estruturamos funis de vendas de alta performance. Clique no link da bio e fale com nosso time!
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 md:mt-10 pt-8 md:pt-10 border-t border-gray-50 space-y-4 md:space-y-6">
              <div className="flex flex-col md:flex-row gap-3 md:gap-4">
                <button 
                  onClick={() => setStatus("approved")}
                  className={`flex-1 py-3 md:py-4 rounded-xl md:rounded-2xl border font-bold text-xs md:text-sm flex items-center justify-center gap-2 transition-all active:scale-95 ${
                    status === "approved" 
                      ? "bg-green-50 border-green-200 text-green-700 shadow-lg shadow-green-100" 
                      : "bg-white border-gray-100 text-gray-400 hover:bg-gray-50 hover:text-gray-600"
                  }`}
                >
                  <Check className="w-4 h-4 md:w-5 md:h-5" />
                  Aprovar Conteúdo
                </button>
                <button 
                  onClick={() => setStatus("adjust")}
                  className={`flex-1 py-3 md:py-4 rounded-xl md:rounded-2xl border font-bold text-xs md:text-sm flex items-center justify-center gap-2 transition-all active:scale-95 ${
                    status === "adjust" 
                      ? "bg-amber-50 border-amber-200 text-amber-700 shadow-lg shadow-amber-100" 
                      : "bg-white border-gray-100 text-gray-400 hover:bg-gray-50 hover:text-gray-600"
                  }`}
                >
                  <MessageSquare className="w-4 h-4 md:w-5 md:h-5" />
                  Solicitar Ajuste
                </button>
              </div>

              {status === "adjust" && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                  <textarea 
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Descreva detalhadamente o que precisa ser ajustado na arte ou no texto..."
                    className="w-full text-sm md:text-base p-4 md:p-6 border border-amber-100 bg-amber-50/30 rounded-2xl md:rounded-3xl focus:outline-none focus:ring-4 focus:ring-amber-400/5 focus:border-amber-400 transition-all font-medium placeholder:text-amber-300"
                    rows={4}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
