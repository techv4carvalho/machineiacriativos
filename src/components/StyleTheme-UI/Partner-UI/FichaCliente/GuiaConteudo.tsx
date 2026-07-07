// src/components/themeStyle/FichaCliente/GuiaConteudo.tsx

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ExternalLink, Target, CalendarDays, ChevronRight, FolderPlus, Loader2, FolderOpen } from 'lucide-react';
import { FichaClienteProps } from './CardProfile';
import { studioService } from '@/services/studioService';
import { CreateEditorialDialog } from '@/components/StyleTheme-UI/Studio-UI/CreateEditorialModal';
import { ModalTitle } from './ModalTitle';

export function PortfolioSection({ partner, brand }: FichaClienteProps) {
  const router = useRouter();
  const [editorials, setEditorials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (partner?.id) {
      setLoading(true);
      studioService.getEditorialsByPartner(partner.id)
        .then(data => setEditorials(data))
        .catch(err => console.error("Error fetching editorials:", err))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [partner?.id]);

  return (
    <div className="space-y-8 md:space-y-10">
      <ModalTitle
        title="Editorial Planner"
        buttonText="Novo"
        buttonIcon={<FolderPlus className="w-4 h-4" />}
        onButtonClick={() => setIsModalOpen(true)}
      />

      {/* Container Principal */}
      <div className="card-dark-glass rounded-2xl p-6 md:p-8 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="w-10 h-10 bg-black/50 border border-white/10 rounded-md flex items-center justify-center">
              <CalendarDays className="w-5 h-5 md:w-5 md:h-5 text-gray-400" />
            </div>
            <div>
              <h3 className="text-lg md:text-xl font-title font-medium text-white">
                Editorial Conteúdo
              </h3>
              <p className="text-[10px] md:text-xs font-sans text-gray-400 mt-1">
                Planejamento de conteúdos e linhas editoriais
              </p>
            </div>
          </div>
        </div>

        <div className="bg-black/50 p-4 rounded-md border border-white/5 space-y-4">
          <div className="flex items-center gap-2 border-b border-white/10 pb-2">
            <FolderOpen className="w-4 h-4 text-gray-600" />
            <h3 className="font-title text-white text-md">Editoriais</h3>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-10 bg-white/5 rounded-md">
              <Loader2 className="w-6 h-6 text-gray-400 animate-spin mb-4" />
              <p className="text-gray-400 text-xs font-sans">Buscando calendários...</p>
            </div>
          ) : editorials.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 bg-white/5 border border-white/10 border-dashed rounded-md">
              <FolderPlus className="w-8 h-8 text-gray-400 mb-3" />
              <h3 className="text-white font-title text-sm mb-1">Nenhum Editorial Encontrado</h3>
              <p className="text-gray-400 text-xs font-sans max-w-sm text-center">
                Este cliente ainda não possui nenhum planejamento de conteúdo.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {editorials.map(ed => {
              let folderLabel = 'Editorial';
              if (ed.createdAt) {
                const d = ed.createdAt.toDate ? ed.createdAt.toDate() : new Date(ed.createdAt);
                const m = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'][d.getMonth()];
                folderLabel = `${m} ${d.getFullYear()}`;
              }

              return (
                <div 
                  key={ed.id}
                  onClick={() => router.push(`/dashboard/editorial/${ed.id}?partnerId=${partner.id}`)}
                  className="flex flex-col p-4 md:p-5 rounded-xl md:rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/10 transition-all cursor-pointer group relative overflow-hidden"
                >
                  <div className="flex items-start justify-between mb-4 relative z-10">
                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl bg-black/50 flex items-center justify-center border border-white/5 shadow-inner">
                      <FolderOpen className="w-5 h-5 md:w-6 md:h-6 text-brand-red group-hover:scale-110 transition-transform" />
                    </div>
                    <span className="text-[10px] md:text-xs font-bold uppercase tracking-wider text-gray-400 bg-black/50 px-2 py-1 rounded-md">
                      {ed.qnt_post || 0} {ed.qnt_post === 1 ? 'POST' : 'POSTS'}
                    </span>
                  </div>
                  <div className="relative z-10">
                    <h4 className="text-white font-title font-medium text-base md:text-lg line-clamp-1">{folderLabel}</h4>
                    <p className="text-gray-400 font-sans font-medium text-[11px] md:text-xs mt-1">
                      Acessar Editorial
                    </p>
                  </div>
                </div>
              );
            })}
            </div>
          )}
        </div>
      </div>

      {/* Modal Novo Editorial */}
      <CreateEditorialDialog 
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          if (partner?.id) {
            setLoading(true);
            studioService.getEditorialsByPartner(partner.id)
              .then(data => setEditorials(data))
              .finally(() => setLoading(false));
          }
        }}
        partnerId={partner?.id}
      />
    </div>
  );
}
