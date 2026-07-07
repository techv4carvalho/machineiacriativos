'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Calendar, Download, Share2, AlertCircle, Clock, Check, X, MessageSquare, Send, CalendarCheck2, Sparkles, Target, CalendarCheck, Settings } from 'lucide-react';
import Link from 'next/link';
import { studioService } from '@/services/studioService';
import { Project } from '@/types';
import { useAuth } from '@/providers/auth-provider';
import CalendarPreview from '@/components/StyleTheme-UI/Content-UI/CalendarPreview';
import CalendarExportView from '@/components/StyleTheme-UI/Content-UI/CalendarExportView';
import { generateCalendarPDF } from '@/utils/pdfExport';
import { getFunctions, httpsCallable } from "firebase/functions";

export default function ProjectDetailsPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, userProfile } = useAuth();
  const projectId = params.projectId as string;
  const partnerIdFromQuery = searchParams.get('partnerId');
  const clientId = searchParams.get('clientId');
  const userIdFromQuery = searchParams.get('userId');

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [regenerating, setRegenerating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [selectedPostsCount, setSelectedPostsCount] = useState<number>(5);
  const [selectedModelAi, setSelectedModelAi] = useState<'gemini-3.5-flash' | 'openai-4.5' | 'claude-3.5'>('gemini-3.5-flash');
  const [feedback, setFeedback] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [hasStartedAutoGenerate, setHasStartedAutoGenerate] = useState(false);
  const [brandName, setBrandName] = useState<string>('');

  const isAdminOrSquadAdm = userProfile?.access_level === 'adm_master' || userProfile?.access_level === 'squad_adm';

  const handleUpdateApproval = async (type: 'internal' | 'client', status: string) => {
    if (!project || !project.partnerId) return;
    setSubmittingReview(true);
    try {
      await studioService.updateProjectApprovalStatus(
        project.id, 
        project.partnerId, 
        type, 
        status, 
        feedback
      );
      setFeedback('');
    } catch (err) {
      console.error(err);
      setError('Erro ao atualizar status de aprovação.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleExportPDF = async () => {
    if (!project) return;
    setIsExporting(true);
    try {
      await generateCalendarPDF(project);
    } catch (err) {
      console.error(err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleRegenerate = async (projectOverride?: Project) => {
      const activeProject = projectOverride || project;
      if (!activeProject) {
          setError("Informações do projeto incompletas para regeneração.");
          return;
      }

      if (!(activeProject as any).selectedThemes) {
          setError("Este projeto não possui temas selecionados definidos para regeneração.");
          return;
      }

      setRegenerating(true);
      try {
        // 1. Precisamos do brandProfile completo para enviar no briefing
        const profileData = await studioService.getBrandProfile(activeProject.brandProfileId as string, activeProject.partnerId, activeProject.userId);
        if (!profileData) throw new Error("Perfil de marca não encontrado.");

        const overriddenBriefingData = {
          ...profileData,
          strategicObjective: (activeProject as any).strategicObjective || profileData.strategicObjective,
          campaignFocus: (activeProject as any).campaignFocus || profileData.campaignFocus,
          toneOfVoice: (activeProject as any).toneOfVoice || profileData.toneOfVoice,
        };

        const positioning = (activeProject as any).selectedPositioning || profileData.selectedPositioning || {
          title: "Posicionamento Geral",
          description: `Posicionamento estratégico focado em ${overriddenBriefingData.strategicObjective || 'educar o público e gerar autoridade'}, especializado em ${overriddenBriefingData.brandSpecialty || overriddenBriefingData.especialidade || 'sua área'} (${overriddenBriefingData.brandNiche || overriddenBriefingData.nicho || 'nicho'}) com tom de voz ${overriddenBriefingData.toneOfVoice || 'apropriado'}.`
        };

          // 2. Chamar a nova Firebase Function 'generateCalendarContent'
          const { getApp } = await import('firebase/app');
          const app = getApp();
          const functions = getFunctions(app, "southamerica-east1");
          const generateCalendarFn = httpsCallable<any, any>(functions, 'generateCalendarContent');
          
          const response = await generateCalendarFn({
            context: {
              brand: {
                brandName: overriddenBriefingData.brandName || overriddenBriefingData.name,
                brandSpecialty: overriddenBriefingData.brandSpecialty || overriddenBriefingData.especialidade,
                brandNiche: overriddenBriefingData.brandNiche || overriddenBriefingData.nicho,
                brandPositioning: positioning.description,
                brandDifferentiator: overriddenBriefingData.brandDifferentiator || overriddenBriefingData.dnaDiferencial,
                idealCustomerProfile: overriddenBriefingData.idealCustomerProfile || overriddenBriefingData.dnaClienteIdeal
              },
              campaign: {
                campaignName: activeProject.name,
                campaignFocus: overriddenBriefingData.campaignFocus,
                strategicObjective: overriddenBriefingData.strategicObjective,
                toneOfVoice: overriddenBriefingData.toneOfVoice,
                selectedContentThemes: (activeProject as any).selectedThemes,
                contentQuantity: activeProject.postsCount || selectedPostsCount,
                aiModel: activeProject.modelAi || selectedModelAi
              }
            },
            stylePartnerId: activeProject.stylePartnerId || activeProject.brandProfileId,
            partnerId: activeProject.partnerId
          });

          const data = response.data;
          
          // 3. Atualizar o Firestore diretamente pelo client-side
          await studioService.updateProject(activeProject.id, { 
            calendar: data.fullCalendar,
            postsCount: activeProject.postsCount || selectedPostsCount,
            modelAi: activeProject.modelAi || selectedModelAi,
            status: 'active'
          }, activeProject.partnerId);

      } catch (err: any) {
          console.error("Erro ao regenerar:", err);
          alert("Falha ao solicitar regeneração: " + (err.message || err));
      } finally {
          setRegenerating(false);
      }
  };

  const handleSendToClient = async () => {
    if (!project || !project.partnerId) return;
    setSubmittingReview(true);
    try {
      await studioService.updateProjectStatus(project.id, project.partnerId, 'preview-cliente');
      // Optionally update internal status too if needed
    } catch (err) {
      console.error(err);
      setError('Erro ao enviar para o cliente.');
    } finally {
      setSubmittingReview(false);
    }
  };

  useEffect(() => {
    if (user && projectId) {
      const unsubscribe = studioService.subscribeToProject(projectId, (data: Project | null) => {
        if (!data) {
          setError('Projeto não encontrado.');
        } else {
          setProject(data);
          if (data.postsCount) {
            setSelectedPostsCount(data.postsCount);
          }
          if (data.modelAi) {
            setSelectedModelAi(data.modelAi as any);
          }
          // If status is 'error', we could show the error message from data.error
          if (data.status === 'error') {
             setError(`Erro na geração: ${data.error || 'Erro desconhecido'}`);
          }
        }
        setLoading(false);
      }, partnerIdFromQuery || clientId || undefined, userIdFromQuery || undefined);

      return () => unsubscribe();
    }
  }, [user, projectId, clientId, partnerIdFromQuery, userIdFromQuery]);

  useEffect(() => {
    const autoGenerate = searchParams.get('autoGenerate') === 'true';
    if (autoGenerate && project && (!project.calendar || project.calendar.length === 0) && !regenerating && !hasStartedAutoGenerate) {
      setHasStartedAutoGenerate(true);
      handleRegenerate(project);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project, searchParams, regenerating, hasStartedAutoGenerate]);

  useEffect(() => {
    // We no longer pre-fetch style guides here as they are only used in Creative Studio
  }, [partnerIdFromQuery]);

  useEffect(() => {
    const fetchBrandName = async () => {
      if (project && project.brandProfileId) {
        try {
          const profileData = await studioService.getBrandProfile(project.brandProfileId as string, project.partnerId, project.userId);
          if (profileData && profileData.brandName) {
            setBrandName(profileData.brandName);
          }
        } catch (e) {
          console.error("Failed to fetch brand profile for name", e);
        }
      }
    };
    fetchBrandName();
  }, [project]);

  if (loading) {
    return (
      <div className="min-h-screen bg-page-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-red"></div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-page-bg p-4 flex flex-col items-center justify-center">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <h1 className="text-xl font-bold text-gray-900 mb-2">Ops! Algo deu errado.</h1>
        <p className="text-gray-400 mb-6">{error}</p>
        <Link href="/dashboard/studio">
          <button className="px-6 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
            Voltar para o Studio
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 md:space-y-8 pb-12 animate-fade-in p-2 md:p-6">
      <div className="space-y-8 animate-fade-in">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href={`/dashboard/studio?id=${partnerIdFromQuery || ''}&tab=generate`} className="p-2 hover:bg-white/5 rounded-md transition-colors">
             <ArrowLeft className="w-5 h-5 text-gray-400" />
          </Link>
          <h1 className="text-sm font-medium font-title text-white">Voltar</h1>
        </div>

          <div className="flex items-center gap-2">
            
            {/* Action: Request Internal Approval (Collaborator only, when draft) */}
            {!isAdminOrSquadAdm && (!project.internalApprovalStatus || (project.internalApprovalStatus as string) === 'draft') && (
               <button 
                onClick={() => handleUpdateApproval('internal', 'pending')}
                disabled={submittingReview}
                className="px-4 py-2 md:px-6 md:py-2.5 bg-brand-gradient text-white rounded-xl text-sm font-bold hover:brightness-110 flex items-center gap-2 transition-all disabled:opacity-50 shadow-sm"
               >
                 <Send className="w-4 h-4" />
                 Solicitar Aprovação Interna
               </button>
            )}
          </div>
        </div>

        {/* Approval Dashboard (For Admins and Reviewers) */}
        {(project.internalApprovalStatus === 'pending' || project.internalApprovalStatus === 'approved' || project.internalApprovalStatus === 'rejected') && (
           <div className="card-dark-glass rounded-2xl md:rounded-3xl p-6 md:p-8 shadow-sm animate-in fade-in slide-in-from-top-2 duration-500">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-4">
                    <div className="shrink-0 w-12 h-12 rounded-xl bg-[#151515] border border-white/5 flex items-center justify-center shadow-inner">
                      {project.internalApprovalStatus === 'approved' ? <Check className="w-5 h-5 text-brand-red" /> : 
                       project.internalApprovalStatus === 'rejected' ? <X className="w-5 h-5 text-brand-red" /> : <Clock className="w-5 h-5 text-brand-red" />}
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-base md:text-lg">Status da Aprovação Interna</h3>
                      <p className="text-xs md:text-sm font-medium text-gray-400 uppercase tracking-wider mt-0.5">
                        {project.internalApprovalStatus === 'pending' ? 'Aguardando Revisão do Squad' : 
                         project.internalApprovalStatus === 'approved' ? 'Aprovado para o Cliente' : 
                         project.internalApprovalStatus === 'rejected' ? 'Necessita Ajustes' : 'Em Favorito'}
                      </p>
                    </div>
                  </div>
                  {(project as any).lastFeedback && (
                    <div className="mt-4 p-3 bg-white/5 rounded-lg border border-white/10 flex gap-2">
                      <MessageSquare className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                      <p className="text-sm text-gray-300 italic">&quot;{ (project as any).lastFeedback }&quot;</p>
                    </div>
                  )}
                </div>

                {isAdminOrSquadAdm && project.internalApprovalStatus === 'pending' && (
                  <div className="flex flex-col gap-4 min-w-[300px]">
                    <textarea 
                      placeholder="Adicione um comentário ou feedback..."
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      className="w-full p-3 text-sm border border-gray-200 rounded-xl focus:ring-0 focus:ring-brand-red outline-none bg-white/50 min-h-[80px]"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <button 
                        onClick={() => handleUpdateApproval('internal', 'rejected')}
                        disabled={submittingReview}
                        className="w-full px-4 py-2.5 bg-white border border-red-200 text-red-600 rounded-xl text-sm font-bold hover:bg-red-50 transition-all flex items-center justify-center gap-2"
                      >
                        <X className="w-4 h-4" />
                        Reprovar
                      </button>
                      <button 
                        onClick={() => handleUpdateApproval('internal', 'approved')}
                        disabled={submittingReview}
                        className="w-full px-4 py-2.5 bg-brand-gradient text-white rounded-xl text-sm font-bold hover:brightness-110 transition-all flex items-center justify-center gap-2 shadow-sm"
                      >
                        <Check className="w-4 h-4" />
                        Aprovar
                      </button>
                    </div>
                  </div>
                )}

                {isAdminOrSquadAdm && project.internalApprovalStatus === 'approved' && project.status !== 'preview-cliente' && (
                  <div className="flex flex-col gap-3 min-w-[250px]">
                    <div className="p-3 bg-green-100/50 rounded-xl border border-green-200">
                      <p className="text-xs text-green-800 font-medium text-center leading-relaxed">
                        Conteúdo aprovado internamente.<br/>Pronto para o cliente?
                      </p>
                    </div>
                    <button 
                      onClick={handleSendToClient}
                      disabled={submittingReview}
                      className="w-full px-6 py-3 bg-brand-gradient text-white rounded-xl text-sm font-bold hover:brightness-110 transition-all flex items-center justify-center gap-2 shadow-lg"
                    >
                      <CalendarCheck2 className="w-5 h-5" />
                      Enviar para o Cliente (Preview)
                    </button>
                  </div>
                )}
              </div>
           </div>
        )}

        {/* Strategy Summary */}
        <div className="card-dark-glass rounded-md p-6 md:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 md:mb-8">
             <div className="flex items-center gap-4">
               <div className="shrink-0 w-12 h-12 rounded-md bg-white/5 flex items-center justify-center border border-white/10">
                 <Settings className="w-5 h-5 text-gray-400" />
               </div>
               <h2 className="text-lg md:text-xl font-title font-medium text-white leading-tight">DIRETRIZ CONTEÚDO</h2>
             </div>
             
             <div className="flex items-center gap-2 text-sm font-sans text-gray-300 bg-white/5 px-3 py-1.5 rounded-md border border-white/10 w-fit">
                <div className="flex items-center gap-1.5 text-green-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                  <span className="text-xs font-bold uppercase tracking-wider">{project.status === 'active' ? 'Ativo' : project.status}</span>
                </div>
                <span className="text-xs">Criado em {project.createdAt?.toLocaleDateString()}</span>
             </div>
          </div>
          
          <div className="grid grid-cols-1 gap-6">
            <div>
              <p className="text-xs font-title text-white mb-2 uppercase tracking-wide">
                MARCA
              </p>
              <p className="font-sans text-sm text-gray-400">
                {brandName || (project as any).brandName || project.name || 'Não definido'}
              </p>
            </div>
            <div>
              <p className="text-xs font-title text-white mb-2 uppercase tracking-wide">
                Objetivo Estratégico
              </p>
              <p className="font-sans text-sm text-gray-400">
                {(project as any).strategicObjective || (project as any).objetivoEstrategico || 'Não definido'}
              </p>
            </div>
            <div>
              <p className="text-xs font-title text-white mb-2 uppercase tracking-wide">
                COMUNICAÇÃO
              </p>
              <p className="font-sans text-sm text-gray-400 capitalize">
                {(project as any).toneOfVoice || (project as any).tomDeVoz || 'Não definido'}
              </p>
            </div>
            <div>
              <p className="text-xs font-title text-white mb-3 uppercase tracking-wide">
                TEMAS
              </p>
              <ul className="flex flex-col gap-2">
                {(project as any).selectedThemes?.map((theme: string) => (
                  <li key={theme} className="text-sm text-gray-400 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                    {theme}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Calendar Grid */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
             <div className="flex items-center gap-4">
                <div className="shrink-0 w-12 h-12 rounded-md bg-white/5 flex items-center justify-center border border-white/10">
                  <CalendarCheck2 className="w-5 h-5 text-gray-400" />
                </div>
                <div>
                  <h2 className="text-lg md:text-xl font-title font-medium text-white leading-tight mb-1">
                    Conteúdos - {project.name}
                  </h2>
                  <p className="text-xs md:text-sm font-sans text-gray-400">
                    Projeto de conteúdos gerados com base nos temas selecionados.
                  </p>
                </div>
             </div>
             
             {project.calendar && project.calendar.length > 0 && (
               <button 
                 onClick={handleExportPDF}
                 disabled={isExporting}
                 className="px-4 py-2 md:px-6 md:py-2.5 bg-brand-red text-white rounded-md text-sm font-bold hover:brightness-110 flex items-center justify-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-sm shrink-0"
               >
                 {isExporting ? (
                   <>
                     <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-lg animate-spin"></div>
                     Exportando...
                   </>
                 ) : (
                   <>
                     <Download className="w-4 h-4" />
                     Baixar PDF
                   </>
                 )}
               </button>
             )}
          </div>

          {!project.calendar || project.calendar.length === 0 ? (
             <div className="card-dark-glass rounded-xl p-12 text-center">
                {regenerating ? (
                  <div className="space-y-6 py-6">
                    <div className="relative w-24 h-24 mx-auto">
                      <div className="absolute inset-0 rounded-full border-4 border-brand-red/10"></div>
                      <div className="absolute inset-0 rounded-full border-4 border-brand-red border-t-transparent animate-spin"></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                      
                      </div>
                    </div>
                    <div className="space-y-2 max-w-md mx-auto">
                      <h3 className="text-xl font-title font-bold text-white animate-pulse">
                        Gerando conteúdo...
                      </h3>
                      <p className="text-gray-400 font-sans text-sm leading-relaxed">
                        Aguarde enquanto está sendo gerado...  
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="w-16 h-16 bg-white/5 rounded-xl flex items-center justify-center mx-auto mb-4 border border-white/10">
                      <Clock className="w-8 h-8 text-brand-red" />
                    </div>
                    <h3 className="text-lg font-title font-semibold text-white mb-2">Confirme sua estratégia...</h3>
                    <p className="text-gray-400 font-sans text-sm max-w-md mx-auto">
                      Após a confirmação, geraremos seu cronograma de conteúdo completo.
                    </p>

                    {/* Hide regenerate button for imported projects */}
                    {!(project as any).isImported && (project as any).origin !== 'sync_purchase' && (
                      <button 
                        onClick={() => handleRegenerate()}
                        disabled={regenerating}
                        className="mt-8 px-12 py-3 bg-brand-gradient text-white font-bold rounded-xl hover:brightness-110 transition-all flex items-center gap-2 mx-auto disabled:opacity-50"
                      >
                        Confirmar estratégia e Gerar
                      </button>
                    )}
                  </>
                )}
             </div>
          ) : (
            <>
              {/* Use ExportView for imported projects, Preview for others */}
              {((project as any).isImported || (project as any).origin === 'sync_purchase') ? (
                <CalendarExportView posts={project.calendar} partnerId={project.partnerId} projectId={project.id} />
              ) : (
                <CalendarPreview posts={project.calendar} partnerId={project.partnerId} projectId={project.id} />
              )}
            </>
          )}
        </div>

      </div>
    </div>
  );
}
