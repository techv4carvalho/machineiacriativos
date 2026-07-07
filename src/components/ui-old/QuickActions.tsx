import React, { useState } from 'react';
import { Plus, Sparkles, Layout } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/providers/auth-provider';

export const QuickActions: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { userProfile } = useAuth();

  const toggleOpen = () => setIsOpen(!isOpen);

  // Clientes não podem criar conteúdos livremente, apenas visualizar o que a agência entrega
  const isClient = userProfile?.role === 'client_user';
  if (isClient) return null;

  return (
    <div className="relative">
      <button 
        onClick={toggleOpen}
        className="px-6 py-2.5 md:px-8 md:py-3 bg-brand-gradient text-white rounded-xl text-sm md:text-base font-semibold hover:brightness-110 transition-all flex items-center justify-center gap-2 transform active:scale-95"
      >
        <Plus className="w-4 h-4 md:w-5 md:h-5" />
        Criar
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)}></div>
          <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-brand-black/10 z-20 overflow-hidden animate-fade-in-down">
            <div className="p-1.5 md:p-2">
              <Link 
                href="/dashboard/projects/new"
                className="w-full text-left px-4 py-3 hover:bg-brand-red/5 rounded-xl flex items-center gap-3 transition-colors group"
                onClick={() => setIsOpen(false)}
              >
                <div className="p-2 bg-[#0B0E14] text-color-icon rounded-lg group-hover:scale-110 transition-all border border-white/5">
                  <Layout className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Criar conteúdos</p>
                  <p className="text-[10px] md:text-xs text-gray-400">Studio IA</p>
                </div>
              </Link>

              <Link 
                href="/dashboard/creative"
                className="w-full text-left px-4 py-3 hover:bg-brand-red/5 rounded-xl flex items-center gap-3 transition-colors group"
                onClick={() => setIsOpen(false)}
              >
                <div className="p-2 bg-[#0B0E14] text-color-icon rounded-lg group-hover:scale-110 transition-all border border-white/5">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Studio Criativo</p>
                  <p className="text-[10px] md:text-xs text-gray-400">Creative IA</p>
                </div>
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
