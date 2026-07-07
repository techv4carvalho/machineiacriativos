'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/providers/auth-provider';
import { studioService } from '@/services/studioService';
import { Project } from '@/types';
import { SidebarProjects } from '@/components/StyleTheme-UI/Studio-UI/ListStudio';
import { CreateEditorialDialog } from '@/components/StyleTheme-UI/Studio-UI/CreateEditorialModal';
import { db } from '@/lib/firebase/firebaseConfig';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { LayoutDashboard, FileText, Calendar, Plus, FolderOpen, CopyPlus, PenTool, SlidersHorizontal, Folders, SquarePlus, Folder } from 'lucide-react';
import Link from 'next/link';
import { TitleModal } from '@/components/StyleTheme-UI/Layout-UI/TitleModal';
import { useRouter, useSearchParams } from 'next/navigation';

export default function StudioPage() {
  const { user, userProfile } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // State
  const [projects, setProjects] = useState<Project[]>([]);
  const [editorials, setEditorials] = useState<any[]>([]);
  const [partners, setPartners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateEditorialOpen, setIsCreateEditorialOpen] = useState(false);
  const selectedPartnerId = searchParams.get('id') || '';
  const selectedTab = (searchParams.get('tab') as 'generate' | 'editorial') || 'generate';

  useEffect(() => {
    if (selectedPartnerId) {
      const partner = partners.find(p => p.id === selectedPartnerId);
      // Fast path: if the partner has cached folder counts, we don't need to fetch projects at all!
      if (partner && !partner.monthlyFolderCounts) {
        studioService.getProjectsByPartner(selectedPartnerId, user?.email || undefined).then(setProjects);
      } else {
        setProjects([]);
      }
      studioService.getEditorialsByPartner(selectedPartnerId).then(setEditorials);
    } else {
      setProjects([]);
      setEditorials([]);
    }
  }, [selectedPartnerId, user?.email, partners]);

  useEffect(() => {
    if (user && userProfile) {
      setLoading(true);
      
      studioService.getAssignedPartners(userProfile).then(async (data) => {
        const fullPartners = await Promise.all(data.map(async (p) => {
          try {
            const pDoc = await getDoc(doc(db, 'partners', p.id));
            if(pDoc.exists()) {
              const pData = pDoc.data();
              return { 
                ...p, 
                isFavorite: pData.isFavorite || false, 
                isHidden: pData.isHidden || false,
                monthlyFolderCounts: pData.monthlyFolderCounts // Novo cache ultra rápido!
              };
            }
          } catch(e) {}
          return { ...p, isFavorite: false, isHidden: false };
        }));
        
        // Adiciona "Uso Pessoal" se não existir para garantir compatibilidade com projetos sem cliente
        if (!fullPartners.find(p => p.id === 'uso-pessoal')) {
           fullPartners.push({ id: 'uso-pessoal', nome_empresa: 'Uso Pessoal', isFavorite: false, isHidden: false });
        }
        
        setPartners(fullPartners);
        setLoading(false);
      });
    }
  }, [user, userProfile]);

  const togglePartnerField = async (partnerId: string, field: string, currentValue: boolean, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Evita atualizar DB para "Uso Pessoal" pois não é um doc na collection partners
    if (partnerId === 'uso-pessoal') {
      setPartners(prev => prev.map(p => p.id === partnerId ? { ...p, [field]: !currentValue } : p));
      return;
    }

    try {
      const pRef = doc(db, 'partners', partnerId);
      await updateDoc(pRef, { [field]: !currentValue });
      setPartners(prev => prev.map(p => p.id === partnerId ? { ...p, [field]: !currentValue } : p));
    } catch (error) {
      console.error(`Error toggling ${field}:`, error);
    }
  };

  const handleSelectSubItem = (partnerId: string, tab: 'generate' | 'editorial') => {
    router.push(`/dashboard/studio?id=${partnerId}&tab=${tab}`);
  };

  // Content for the right panel
  const selectedPartner = partners.find(p => p.id === selectedPartnerId);

  return (
    <>
      <TitleModal
        title="Studio Conteúdo"
      />
      <div className="space-y-6 md:space-y-8 pb-12 pt-6 md:pt-8 px-4 md:px-8 animate-fade-in text-white relative z-10 w-full">
      <div className="flex flex-col lg:flex-row min-h-[calc(100vh-12rem)] gap-4 md:gap-6 lg:gap-8 w-full">
        {/* Sidebar de Pastas */}
      <div className="w-full lg:w-80 shrink-0">
        <div className="h-[calc(100vh-8rem)] flex flex-col sticky top-4">
          {loading ? (
            <div className="w-full h-full card-dark-glass rounded-2xl md:rounded-3xl animate-pulse bg-white/5" />
          ) : (
            <SidebarProjects 
              partners={partners}
              squadName={userProfile?.squad_name || 'Geral'}
              selectedPartnerId={selectedPartnerId}
              selectedTab={selectedTab}
              onSelectSubItem={handleSelectSubItem}
              onToggleField={togglePartnerField}
            />
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 w-full card-dark-glass rounded-2xl md:rounded-3xl p-4 md:p-8 flex flex-col border border-white/5 bg-black/80 backdrop-blur-md relative shadow-2xl">
        {selectedPartnerId && selectedPartner ? (
          <div className="flex-1 flex flex-col w-full animate-fade-in max-w-5xl mx-auto">
             <div className="border-b border-white/10 pb-4 mb-6">
                <h2 className="text-xl md:text-2xl font-title text-white mb-2 flex items-center gap-3">
                  {selectedTab === 'generate' ? (
                    <FolderOpen className="w-6 h-6 text-gray-400" />
                  ) : (
                    <FolderOpen className="w-6 h-6 text-gray-400" />
                  )}
                  {selectedPartner.nome_empresa} 
                  <span className="text-gray-500 font-title font-semibold uppercase text-sm md:text-md">/ {selectedTab === 'generate' ? 'Studio Conteúdo' : 'Editorial Planner'}</span>
                </h2>
             </div>
             
             {/* Dynamic Content Based on Tab */}
             <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
                {selectedTab === 'generate' ? (
                  <div className="flex flex-col h-full gap-6 md:gap-8">
                    {/* Parte Superior: Ação */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6 p-4 md:p-6 card-dark-glass rounded-lg">
                      <div>
                        <h3 className="text-base md:text-xl font-title text-white mb-1">Criar Conteúdo</h3>
                        <p className="text-xs md:text-sm font-sans text-gray-400">
                          Gere estratégias e conteúdos completos em 3 etapas simples para {selectedPartner.nome_empresa}.
                        </p>
                      </div>
                      <Link href={`/dashboard/projects/new?partnerId=${selectedPartner.id}`}>
                        <button className="flex items-center gap-2 px-4 py-2 bg-brand-red text-white rounded-md text-sm font-title font-medium hover:brightness-110 transition-all shadow-[0_0_10px_rgba(245,72,20,0.3)] whitespace-nowrap">
                          <Plus className="w-4 h-4" />
                          CONTEÚDO
                        </button>
                      </Link>
                    </div>

                    <div className="w-full h-px bg-gradient-to-r from-transparent via-white to-transparent my-2" />

                    {/* Parte Inferior: Pastas Mensais (Virtual Folders) */}
                    <div className="flex flex-col flex-1">
                      <div className="mb-4 md:mb-6">
                        <h3 className="text-md md:text-lg font-title text-white mb-1">Projeto Conteúdo</h3>
                        <p className="text-xs md:text-sm font-sans text-gray-400">Selecione seus conteúdos preferidos e monte seu cronograma de publicações.</p>
                      </div>

                      {(() => {
                        const getDate = (dateObj: any) => {
                          if (!dateObj) return new Date();
                          if (dateObj.toDate) return dateObj.toDate();
                          if (typeof dateObj === 'string') return new Date(dateObj);
                          return dateObj;
                        };
                        const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
                        
                        let sortedFolders: any[] = [];
                        
                        if (selectedPartner.monthlyFolderCounts && Object.keys(selectedPartner.monthlyFolderCounts).length > 0) {
                           // ULTRA FAST PATH: Sem ler projetos (0 reads!)
                           sortedFolders = Object.entries(selectedPartner.monthlyFolderCounts).map(([key, count]) => {
                             const [m, y] = key.split('-');
                             return {
                               key,
                               label: `${months[parseInt(m, 10) - 1]} ${y}`,
                               count,
                               year: parseInt(y, 10),
                               month: parseInt(m, 10)
                             };
                           });
                        } else {
                           // LEGACY FALLBACK: Partner antigo que ainda não tem o contador, agrupa pelos projetos lidos
                           const partnerProjects = projects.filter(p => p.partnerId === selectedPartnerId);
                           
                           const folderGroups = partnerProjects.reduce((acc, proj) => {
                             const d = getDate(proj.createdAt);
                             const monthStr = String(d.getMonth() + 1).padStart(2, '0');
                             const year = d.getFullYear();
                             const key = `${monthStr}-${year}`;
                             
                             if (!acc[key]) {
                               acc[key] = { label: `${months[d.getMonth()]} ${year}`, count: 0, key, year, month: d.getMonth() + 1 };
                             }
                             acc[key].count++;
                             return acc;
                           }, {} as Record<string, any>);
                           
                           sortedFolders = Object.values(folderGroups);
                        }

                        sortedFolders.sort((a, b) => {
                           if (b.year !== a.year) return b.year - a.year;
                           return b.month - a.month;
                        });

                        if (sortedFolders.length === 0) {
                          return (
                            <div className="flex flex-col items-center justify-center p-6 md:p-12 text-center card-dark-glass border-dashed rounded-lg">
                              <FolderOpen className="w-8 h-8 md:w-10 md:h-10 text-gray-400 mb-3 md:mb-4" />
                              <h4 className="text-gray-300 text-base md:text-lg font-title mb-1">Nenhum Conteúdo Gerado</h4>
                              <p className="text-gray-400 font-title text-xs md:text-sm">Os cronogramas gerados aparecerão organizados por mês aqui.</p>
                            </div>
                          );
                        }

                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 pb-12">
                            {sortedFolders.map((folder: any) => (
                              <Link key={folder.key} href={`/dashboard/foldercontent?partnerId=${selectedPartnerId}&month=${folder.key}`}>
                                <div className="flex flex-col p-4 md:p-5 rounded-xl md:rounded-2xl card-dark-glass hover:bg-white/10 hover:border-white/10 transition-all cursor-pointer group relative overflow-hidden">
                                  <div className="flex items-start justify-between mb-4 relative z-10">
                                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-lg bg-black/50 flex items-center justify-center border border-white/5 shadow-inner">
                                      <FolderOpen className="w-5 h-5 md:w-6 md:h-6 text-brand-red group-hover:scale-110 transition-transform" />
                                    </div>
                                    <span className="text-[10px] md:text-xs font-title uppercase tracking-wider text-gray-400 bg-black/80 px-2 py-1 rounded-md">
                                      {folder.count} {folder.count === 1 ? 'PROJETO' : 'PROJETOS'}
                                    </span>
                                  </div>
                                  <div className="relative z-10">
                                    <h4 className="text-white font-title font-title text-base md:text-lg">{folder.label}</h4>
                                    <p className="text-gray-400 font-sans font-title text-[11px] md:text-xs mt-1">Acessar Conteúdo</p>
                                  </div>
                                </div>
                              </Link>
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col h-full gap-6 md:gap-8">
                    {/* Parte Superior: Ação */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6 p-4 md:p-6 card-dark-glass rounded-xl md:rounded-2xl">
                      <div>
                        <h3 className="text-base md:text-xl font-title text-white mb-1">Criar Editorial</h3>
                        <p className="text-xs md:text-sm font-sans text-gray-400">
                          Crie linhas editoriais, grade de posts e organize suas publicações.
                        </p>
                      </div>
                      <button 
                        onClick={() => setIsCreateEditorialOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-brand-red text-white rounded-md text-sm font-title font-medium hover:brightness-110 transition-all shadow-[0_0_10px_rgba(245,72,20,0.3)] whitespace-nowrap"
                      >
                        <Plus className="w-4 h-4" />
                        PLANNER
                      </button>
                    </div>

                    <div className="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent my-2" />

                    {/* Parte Inferior: Pastas Mensais (Virtual Folders) */}
                    <div className="flex flex-col flex-1">
                      <div className="mb-4 md:mb-6">
                        <h3 className="text-base md:text-lg font-title text-white mb-1">Editorial Planner</h3>
                        <p className="text-xs md:text-sm font-sans text-gray-400">Monte grades e linhas editoriais completas, visualize e organize suas publicações</p>
                      </div>

                      {(() => {
                        const getDate = (dateObj: any) => {
                          if (!dateObj) return new Date();
                          if (dateObj.toDate) return dateObj.toDate();
                          if (typeof dateObj === 'string') return new Date(dateObj);
                          return dateObj;
                        };
                        const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
                        
                        let sortedFolders: any[] = [];
                        
                        // For editorials, we group by created month for now. We could also use monthlyFolderCounts if we add it for editorials later.
                        const folderGroups = editorials.reduce((acc, edit) => {
                          const d = getDate(edit.createdAt);
                          const monthStr = String(d.getMonth() + 1).padStart(2, '0');
                          const year = d.getFullYear();
                          const key = `${monthStr}-${year}`;
                          
                          if (!acc[key]) {
                            acc[key] = { label: `${months[d.getMonth()]} ${year}`, count: 0, key, year, month: d.getMonth() + 1 };
                          }
                          acc[key].count++;
                          return acc;
                        }, {} as Record<string, any>);
                        
                        sortedFolders = Object.values(folderGroups);

                        sortedFolders.sort((a, b) => {
                           if (b.year !== a.year) return b.year - a.year;
                           return b.month - a.month;
                        });

                        if (sortedFolders.length === 0) {
                          return (
                            <div className="flex flex-col items-center justify-center p-6 md:p-12 text-center card-dark-glass border-dashed rounded-xl md:rounded-2xl">
                              <FolderOpen className="w-8 h-8 md:w-10 md:h-10 text-gray-400 mb-3 md:mb-4" />
                              <h4 className="text-white md:text-lg font-title mb-1">Nenhum Editorial Criado</h4>
                              <p className="text-gray-400 font-title text-xs md:text-sm">Os planejamentos de conteúdo criados aparecerão organizados por mês aqui.</p>
                            </div>
                          );
                        }

                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 pb-12">
                            {sortedFolders.map((folder: any) => (
                              <Link key={folder.key} href={`/dashboard/folderplanner?partnerId=${selectedPartnerId}&month=${folder.key}`}>
                                <div className="flex flex-col p-4 md:p-5 rounded-xl md:rounded-2xl card-dark-glass hover:bg-white/10 hover:border-white/10 transition-all cursor-pointer group relative overflow-hidden">
                                  <div className="flex items-start justify-between mb-4 relative z-10">
                                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl bg-black/50 flex items-center justify-center border border-white/5 shadow-inner">
                                      <FolderOpen className="w-5 h-5 md:w-6 md:h-6 text-brand-red group-hover:scale-110 transition-transform" />
                                    </div>
                                    <span className="text-[10px] md:text-xs font-bold uppercase tracking-wider text-gray-400 bg-black/50 px-2 py-1 rounded-md">
                                      {folder.count} {folder.count === 1 ? 'EDITORIAL' : 'EDITORIAIS'}
                                    </span>
                                  </div>
                                  <div className="relative z-10">
                                    <h4 className="text-white font-title font-bold text-base md:text-lg">{folder.label}</h4>
                                    <p className="text-gray-400 font-sans font-medium text-[11px] md:text-xs mt-1">Acessar Planner</p>
                                  </div>
                                </div>
                              </Link>
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                )}
             </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center select-none p-4 md:p-6">
            <div className="w-16 h-16 md:w-20 md:h-20 card-dark-glass rounded-full flex items-center justify-center mb-4 md:mb-6">
              <Folder className="w-8 h-8 md:w-10 md:h-10 text-gray-400" />
            </div>
            <h3 className="text-base md:text-xl font-title text-white mb-2">Nenhum Cliente Selecionado</h3>
            <p className="text-xs md:text-sm font-title text-gray-400 max-w-sm">
              Selecione um arquivo na barra lateral para visualizar.
            </p>
          </div>
        )}
      </div>

      </div>

      {isCreateEditorialOpen && selectedPartner && (
        <CreateEditorialDialog
          isOpen={isCreateEditorialOpen}
          onClose={() => setIsCreateEditorialOpen(false)}
          partnerId={selectedPartner.id}
          onSuccess={(id) => {
            setIsCreateEditorialOpen(false);
            router.push(`/dashboard/editorial/${id}?partnerId=${selectedPartner.id}`);
          }}
        />
      )}
    </div>
    </>
  );
}
