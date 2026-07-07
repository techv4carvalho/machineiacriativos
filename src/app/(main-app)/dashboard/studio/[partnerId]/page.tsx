'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Plus, Calendar, ArrowRight, Folder, Building2, Search } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { useAuth } from '@/providers/auth-provider';
import { studioService } from '@/services/studioService';
import { Project } from '@/types';

export default function StudioPartnerPage({ params }: { params: Promise<{ partnerId: string }> }) {
  const router = useRouter();
  const resolvedParams = React.use(params);
  const { user, userProfile } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [partnerName, setPartnerName] = useState<string>('Carregando...');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      const allProjects = await studioService.getProjects(user.uid, userProfile);
      
      const filtered = allProjects.filter(p => {
        if (resolvedParams.partnerId === 'uso-pessoal') {
          return !p.partnerId;
        }
        return p.partnerId === resolvedParams.partnerId;
      });
      setProjects(filtered);

      if (resolvedParams.partnerId === 'uso-pessoal') {
        setPartnerName('Uso Pessoal');
      } else {
        const partners = await studioService.getAssignedPartners(userProfile);
        const p = partners.find(p => p.id === resolvedParams.partnerId);
        if (p) {
          setPartnerName(p.nome_empresa);
        } else {
          setPartnerName('Cliente Desconhecido');
        }
      }
    } catch (error) {
      console.error('Error loading partner data:', error);
      setPartnerName('Erro ao carregar');
    } finally {
      setLoading(false);
    }
  }, [user, userProfile, resolvedParams.partnerId]);

  useEffect(() => {
    if (user && userProfile) {
      loadData();
    }
  }, [user, userProfile, loadData]);

  return (
    <div className="space-y-6 md:space-y-8 pb-12 animate-fade-in p-2 md:p-6">
      <button 
        onClick={() => router.push('/dashboard/studio')}
        className="flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-brand-red transition-colors mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar para Pastas
      </button>

      <div className="mb-6 md:mb-8 text-left flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center border border-gray-100 shrink-0">
           {resolvedParams.partnerId === 'uso-pessoal' ? (
              <Folder className="w-6 h-6 text-gray-400" />
           ) : (
              <Building2 className="w-6 h-6 text-gray-400" />
           )}
        </div>
        <div>
          <h1 className="text-xl md:text-3xl font-bold font-title text-gray-900 tracking-tight">{partnerName}</h1>
          <p className="text-gray-400 font-sans text-xs md:text-base mt-1.5 md:mt-2">Projetos de conteúdo para esta marca.</p>
        </div>
      </div>

      {/* Search Input and Action */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
           <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
           <input 
             type="text"
             placeholder="Buscar por nome do conteúdo..."
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
             className="w-full pl-12 pr-4 py-3 md:py-3.5 bg-white border border-gray-200 shadow-sm rounded-2xl focus:ring-0 focus:ring-brand-red/20 focus:border-brand-red outline-none transition-all text-sm md:text-base font-medium text-gray-700"
           />
        </div>
        <Link href={resolvedParams.partnerId === 'uso-pessoal' ? '/dashboard/projects/new' : `/dashboard/projects/new?partnerId=${resolvedParams.partnerId}`} className="shrink-0 flex">
          <button className="bg-brand-gradient w-full justify-center text-white px-6 py-2.5 md:px-8 md:py-3 rounded-xl text-sm md:text-base font-sans font-medium transition-all flex items-center gap-2 hover:brightness-110 shadow-sm">
            <Plus className="w-4 h-4 md:w-5 md:h-5" />
            Criar Conteúdo
          </button>
        </Link>
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="card-premium p-8 h-64 animate-pulse"></div>
            ))}
          </div>
        ) : projects.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase())).length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
                 {projects.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase())).map(project => {
                    const clientId = (project as any).clientId;
                    const isImported = (project as any).isImported || (project as any).origin === 'sync_purchase';
                    const href = isImported
                     ? `/dashboard/history/${project.id}`
                     : (project.partnerId 
                         ? `/dashboard/projects/${project.id}?partnerId=${project.partnerId}`
                         : (project.userId 
                             ? `/dashboard/projects/${project.id}?userId=${project.userId}`
                             : (clientId 
                                 ? `/dashboard/projects/${project.id}?clientId=${clientId}`
                                 : `/dashboard/projects/${project.id}`)));

                    return (
                     <Link 
                       key={project.id} 
                       href={href}
                       className="group card-premium p-6 md:p-8 relative overflow-hidden transition-all flex flex-col h-full bg-white border border-gray-100 rounded-2xl md:rounded-3xl shadow-sm hover:shadow-md hover:border-gray-300"
                     >
                       {/* Card Decoration */}
                       <div className="absolute top-0 right-0 w-32 h-32 bg-brand-red/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover:bg-brand-red/10 transition-colors duration-500"></div>

                       {/* Header */}
                       <div className="flex items-center gap-4 mb-6 relative z-10 flex-1">
                         <div className="shrink-0 w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center border border-gray-100 group-hover:bg-brand-red/5 group-hover:border-brand-black/20 transition-all duration-500">
                           <Calendar className="w-6 h-6 text-gray-400 group-hover:text-brand-red transition-colors" />
                         </div>
                         <div className="min-w-0">
                            <h3 className="text-sm md:text-base font-bold text-gray-900 group-hover:text-brand-red transition-colors line-clamp-2 leading-tight">
                               {project.name}
                            </h3>
                         </div>
                       </div>

                       {/* Tags */}
                       <div className="flex flex-col gap-1.5 mb-5 relative z-10 flex-1 mt-4">
                           {/* Criado */}
                           <div className="flex items-center justify-between border-b border-gray-50 pb-1.5 gap-2">
                              <span className="text-[9px] md:text-[10px] font-bold text-gray-400 uppercase tracking-wider shrink-0">Criado</span>
                              <span className="text-[9px] md:text-[10px] font-bold text-gray-700 uppercase tracking-wider truncate text-right">
                                {new Date(project.createdAt).toLocaleDateString()}
                              </span>
                           </div>

                           {/* Conteudos */}
                           {project.calendar && project.calendar.length > 0 && (
                             <div className="flex items-center justify-between border-b border-gray-50 pb-1.5 gap-2">
                                <span className="text-[9px] md:text-[10px] font-bold text-gray-400 uppercase tracking-wider shrink-0">Cronograma</span>
                                <span className="text-[9px] md:text-[10px] font-bold text-gray-700 uppercase tracking-wider truncate text-right">
                                  {project.calendar.length} Conteúdos
                                </span>
                             </div>
                           )}

                           {/* Objetivo */}
                           {((project as any).strategicObjective || (project as any).objetivoEstrategico) && (
                             <div className="flex items-center justify-between border-b border-gray-50 pb-1.5 gap-2">
                                <span className="text-[9px] md:text-[10px] font-bold text-gray-400 uppercase tracking-wider shrink-0">Objetivo</span>
                                <span className="text-[9px] md:text-[10px] font-bold text-gray-700 uppercase tracking-wider truncate text-right" title={(project as any).strategicObjective || (project as any).objetivoEstrategico}>
                                  {(project as any).strategicObjective || (project as any).objetivoEstrategico}
                                </span>
                             </div>
                           )}

                           {/* Comunicacao */}
                           {((project as any).toneOfVoice || (project as any).tomDeVoz) && (
                             <div className="flex items-center justify-between pb-1.5 gap-2">
                                <span className="text-[9px] md:text-[10px] font-bold text-gray-400 uppercase tracking-wider shrink-0">Comunicação</span>
                                <span className="text-[9px] md:text-[10px] font-bold text-gray-700 uppercase tracking-wider truncate text-right" title={(project as any).toneOfVoice || (project as any).tomDeVoz}>
                                  {(project as any).toneOfVoice || (project as any).tomDeVoz}
                                </span>
                             </div>
                           )}
                       </div>

                       <div className="mt-auto pt-4 border-t border-gray-50 relative z-10">
                         <div className="w-full flex items-center justify-between text-[11px] md:text-xs font-bold text-gray-400 group-hover:text-brand-red transition-all">
                           <span className="uppercase tracking-wider">Acessar Projeto</span>
                           <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                         </div>
                       </div>
                     </Link>
                    );
                 })}
              </div>
            ) : (
          <div className="col-span-full py-24 text-center bg-white/60 backdrop-blur-xl rounded-3xl border border-dashed border-gray-200">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Calendar className="w-10 h-10 text-gray-200" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Nenhum conteúdo encontrado</h3>
            <p className="text-gray-400 mt-2 max-w-xs mx-auto">
              Você ainda não tem projetos de conteúdo nesta pasta ou sua busca não retornou resultados.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
