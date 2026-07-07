'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/providers/auth-provider';
import { Settings, Calendar as CalendarIcon, Plug, Loader2, ArrowRight, Brain, Sparkles, Lightbulb } from 'lucide-react';
import { CalendarSyncModal } from '@/components/ui-old/CalendarSyncModal';
import { AIConfigModal } from '@/components/StyleTheme-UI/Creative-UI/AIConfigModal';


function SettingsContent() {
  const { user, userProfile, isLoading } = useAuth();
  const [displayName, setDisplayName] = useState('');
  
  // Integrações
  const [isInstagramConnected, setIsInstagramConnected] = useState(false);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [isAIConfigModalOpen, setIsAIConfigModalOpen] = useState(false);

  const searchParams = useSearchParams();
  
  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '');
    }
  }, [user]);



  const handleSaveChanges = () => {
    alert('Funcionalidade de salvar ainda não implementada.');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-brand-red" />
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6 pb-10 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-xl md:text-3xl font-bold font-title text-gray-900 flex items-center gap-2">
            <Settings className="w-6 h-6 md:w-8 md:h-8 text-color-icon mb-1" />
            Configurações
          </h1>
          <p className="text-gray-400 text-xs md:text-sm">
            Gerencie integrações e preferências da sua conta.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-6">
        {/* Integrações */}
        <div className="bg-white rounded-2xl md:rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden flex flex-col">
          <div className="p-4 md:p-6 border-b border-gray-100 bg-gray-50/50 flex items-center gap-2">
            <Plug className="w-4 h-4 md:w-5 md:h-5 text-color-icon" />
            <h3 className="text-base md:text-lg font-bold font-title text-gray-900">Integrações</h3>
          </div>
          
          <div className="p-4 md:p-8 space-y-4 flex-1">
            <p className="text-xs md:text-sm text-gray-400">
              Conecte suas ferramentas externas para centralizar seu fluxo de trabalho no Studio.
            </p>

            <div className="border border-gray-100 rounded-xl md:rounded-2xl p-4 md:p-6 flex items-center justify-between hover:border-brand-red/50 transition-all group bg-white shadow-sm">
              <div className="flex items-center gap-3 md:gap-4">
                <div>
                  <h4 className="text-sm md:text-base font-bold text-gray-900 font-title">Google Agenda</h4>
                  <p className="text-[10px] md:text-xs text-gray-400 font-medium">Sincronize seus cronogramas</p>
                </div>
              </div>
              
              <button 
                onClick={() => setIsSyncModalOpen(true)}
                className="flex items-center gap-1.5 text-xs md:text-sm font-bold text-gray-700 bg-gray-50 px-4 py-2 md:px-5 md:py-2.5 rounded-xl hover:bg-gray-100 transition-all border border-gray-200 shadow-sm active:scale-95"
              >
                Conectar <ArrowRight className="w-3.5 h-3.5 text-color-icon" />
              </button>
            </div>
          </div>
        </div>


        {/* Inteligência Artificial */}
        <div className="bg-white rounded-2xl md:rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden flex flex-col">
          <div className="p-4 md:p-6 border-b border-gray-100 bg-gray-50/50 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 md:w-5 md:h-5 text-color-icon" />
            <h3 className="text-base md:text-lg font-bold font-title text-gray-900">Inteligência Artificial</h3>
          </div>
          
          <div className="p-4 md:p-8 space-y-4 flex-1">
            <p className="text-xs md:text-sm text-gray-400">
              Configure os modelos de IA e bibliotecas de estilo para suas gerações de conteúdo.
            </p>

            <div className="border border-gray-100 rounded-xl md:rounded-2xl p-4 md:p-6 flex items-center justify-between hover:border-brand-red/50 transition-all group bg-white shadow-sm">
              <div className="flex items-center gap-3 md:gap-4">
                <div>
                  <h4 className="text-sm md:text-base font-bold text-gray-900 font-title">Modelos & Estilos</h4>
                  <p className="text-[10px] md:text-xs text-gray-400 font-medium">Defina seu modelo de IA</p>
                </div>
              </div>
              
              <button 
                onClick={() => setIsAIConfigModalOpen(true)}
                className="flex items-center gap-1.5 text-xs md:text-sm font-bold text-gray-700 bg-gray-50 px-4 py-2 md:px-5 md:py-2.5 rounded-xl hover:bg-gray-100 transition-all border border-gray-200 shadow-sm active:scale-95"
              >
                Configurar <ArrowRight className="w-3.5 h-3.5 text-color-icon" />
              </button>
            </div>
          </div>
        </div>

      </div>

      <CalendarSyncModal 
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        userId={user?.uid}
      />

      <AIConfigModal 
        isOpen={isAIConfigModalOpen}
        onClose={() => setIsAIConfigModalOpen(false)}
        userProfile={userProfile}
      />
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-[50vh]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-red border-t-transparent" />
      </div>
    }>
      <SettingsContent />
    </Suspense>
  );
}
