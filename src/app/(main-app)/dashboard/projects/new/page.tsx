'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Check, ChevronRight, Sparkles, Target, LayoutGrid, Calendar, Settings, ListOrdered, CalendarCheck } from 'lucide-react';
import { getFunctions, httpsCallable } from "firebase/functions";
import { getApp } from "firebase/app";
import Link from 'next/link';
import { useAuth } from '@/providers/auth-provider';
import { studioService } from '@/services/studioService';
import { BrandProfile, PositioningOption } from '@/types';
import { ACCESS_LIMITS, AccessLevel } from '@/lib/constants';
import { objectives, tones } from '@/lib/constants/brand-profile';
import { useComunicUser } from '@/components/StyleTheme-UI/Layout-UI/ComunicUser';

// Steps
const STEPS = [
  { id: 1, name: '1. ESTRATÉGIA', icon: Settings },
  { id: 2, name: '2. TEMAS', icon: ListOrdered },
  { id: 3, name: '3. CONTEÚDO', icon: CalendarCheck },
];

function NewProjectContent() {
  const router = useRouter();
  const { user, userProfile } = useAuth();
  const { showComunic } = useComunicUser();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [partners, setPartners] = useState<{id: string, nome_empresa: string}[]>([]);
  const [selectedPartnerId, setSelectedPartnerId] = useState<string>('');
  const [profiles, setProfiles] = useState<BrandProfile[]>([]);
  
  // State for the journey
  const [selectedProfile, setSelectedProfile] = useState<BrandProfile | null>(null);
  const [selectedPositioning, setSelectedPositioning] = useState<PositioningOption | null>(null);
  const [themeOptions, setThemeOptions] = useState<string[]>([]);
  const [selectedContentThemes, setSelectedContentThemes] = useState<string[]>([]);
  const [campaignName, setCampaignName] = useState('');
  const [contentQuantity, setContentQuantity] = useState<number>(5);
  const [aiModel, setAiModel] = useState<'gemini-3.5-flash' | 'openai-4.5' | 'claude-3.5'>('gemini-3.5-flash');
  const [visualIdentity, setVisualIdentity] = useState<any>(null);
  const [selectedFormat, setSelectedFormat] = useState<'1080x1080' | '1080x1350'>('1080x1080');
  const [canvaUrl, setCanvaUrl] = useState('');
  const [canvaDesignId, setCanvaDesignId] = useState('');
  const [useManualDesign, setUseManualDesign] = useState(false);

  // Dynamic Strategic parameters override
  const [strategicObjectives, setStrategicObjectives] = useState<string[]>([]);
  const [campaignFocus, setCampaignFocus] = useState<string>('');
  const [toneOfVoice, setToneOfVoice] = useState<string>('');

  const accessLevel = (userProfile?.access_level || 'collaborator') as AccessLevel;
  const postsLimit = ACCESS_LIMITS[accessLevel]?.posts_per_calendar || 15;

  const searchParams = useSearchParams();
  const preSelectedProfileId = searchParams.get('profileId');
  const partnerIdFromQuery = searchParams.get('partnerId');

  // Load partners on mount
  useEffect(() => {
    if (user && userProfile) {
      studioService.getAssignedPartners(userProfile).then((data) => {
        setPartners(data);
        if (partnerIdFromQuery) {
          setSelectedPartnerId(partnerIdFromQuery);
        } else if (data.length > 0) {
          setSelectedPartnerId(prev => prev || data[0].id);
        }
      });
    }
  }, [user, userProfile, partnerIdFromQuery]);

  // Load profiles when partner changes
  useEffect(() => {
    if (selectedPartnerId) {
      setLoading(true);
      studioService.getBrandProfilesByPartner(selectedPartnerId).then(data => {
        setProfiles(data);
        if (data.length > 0) {
          const profile = data[0];
          setSelectedProfile(profile); // Auto-select first/main profile
          
          let initialObjectives: string[] = [];
          if (Array.isArray(profile.strategicObjective)) {
            initialObjectives = profile.strategicObjective;
          } else if (typeof profile.strategicObjective === 'string') {
            initialObjectives = [profile.strategicObjective];
          } else if (typeof profile.objetivoEstrategico === 'string') {
            initialObjectives = [profile.objetivoEstrategico];
          }
          setStrategicObjectives(initialObjectives);
          
          setCampaignFocus(profile.campaignFocus || profile.dnaFocoMes || '');
          setToneOfVoice(profile.toneOfVoice || profile.tomDeVoz || '');
        } else {
          setSelectedProfile(null);
          setCampaignName('');
          setStrategicObjectives([]);
          setCampaignFocus('');
          setToneOfVoice('');
        }
        setLoading(false);
      });
    }
  }, [selectedPartnerId]);

  // Load visual identity when profile changes
  useEffect(() => {
    if (selectedPartnerId && selectedProfile) {
      studioService.getVisualIdentity(selectedPartnerId, selectedProfile.id).then(setVisualIdentity);
    } else {
      setVisualIdentity(null);
    }
  }, [selectedPartnerId, selectedProfile]);

  // --- ACTIONS ---

  const handleGenerateThemes = async () => {
    if (!selectedProfile) return;
    if (!campaignName.trim()) {
      showComunic('Por favor, insira o Nome do Projeto.', 'error');
      return;
    }
    if (!contentQuantity) {
      showComunic('Por favor, selecione a quantidade de conteúdos.', 'error');
      return;
    }
    if (!aiModel) {
      showComunic('Por favor, selecione o modelo de IA.', 'error');
      return;
    }
    if (strategicObjectives.length === 0) {
      showComunic('Por favor, selecione ao menos um Objetivo Estratégico.', 'error');
      return;
    }
    if (!campaignFocus.trim()) {
      showComunic('Por favor, preencha o Foco do mês/campanha atual.', 'error');
      return;
    }
    if (!toneOfVoice) {
      showComunic('Por favor, selecione um Tom de Voz.', 'error');
      return;
    }

    setLoading(true);
    try {
      const positioning = selectedProfile.selectedPositioning || {
        title: "Posicionamento Geral",
        description: `Posicionamento estratégico focado em ${strategicObjectives.join(', ')}, especializado em ${selectedProfile.brandSpecialty || selectedProfile.especialidade || 'sua área'} (${selectedProfile.brandNiche || selectedProfile.nicho || 'nicho'}) com tom de voz ${toneOfVoice}.`
      };
      setSelectedPositioning(positioning);

      const app = getApp();
      const functions = getFunctions(app, "southamerica-east1");
      const generateThemesContent = httpsCallable(functions, "generateThemesContent");

      const result = await generateThemesContent({
        context: {
          brand: {
            brandName: selectedProfile.brandName || selectedProfile.name,
            brandWebsite: selectedProfile.brandWebsite || selectedProfile.website,
            brandSpecialty: selectedProfile.brandSpecialty || selectedProfile.especialidade,
            brandNiche: selectedProfile.brandNiche || selectedProfile.nicho,
            brandPositioning: positioning.description,
            brandDifferentiator: selectedProfile.brandDifferentiator || selectedProfile.dnaDiferencial,
            idealCustomerProfile: selectedProfile.idealCustomerProfile || selectedProfile.dnaClienteIdeal
          },
          campaign: {
            campaignName: campaignName,
            campaignFocus: campaignFocus,
            strategicObjective: strategicObjectives,
            toneOfVoice: toneOfVoice,
            contentQuantity: contentQuantity,
            aiModel: aiModel
          }
        }
      });

      const data = result.data as any;
      if (!data.success) {
        throw new Error('Falha na requisição da Cloud Function');
      }

      setThemeOptions(data.themes);
      setCurrentStep(2);
    } catch (error) {
      console.error('Error generating themes:', error);
      showComunic('Erro ao gerar temas. Tente novamente.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async () => {
    if (!user || !selectedProfile || !selectedPositioning || selectedContentThemes.length === 0) return;
    setLoading(true);
    try {
      let finalCanvaId = canvaDesignId;
      
      // Se estiver usando manual, extrair o ID da URL se o input foi preenchido
      if (useManualDesign && canvaUrl && !finalCanvaId) {
          try {
              const urlObj = new URL(canvaUrl);
              const parts = urlObj.pathname.split('/');
              const designIndex = parts.findIndex(p => p === 'design');
              if (designIndex !== -1 && parts[designIndex + 1]) {
                  finalCanvaId = parts[designIndex + 1];
              }
          } catch (e) {}
      }

      const projectId = await studioService.createProject(user.uid, user.email || '', {
        name: campaignName || `Projeto ${selectedProfile.brandName || selectedProfile.name}`,
        brandProfileId: selectedProfile.id!,
        // @ts-ignore - extending Project type dynamically for now
        selectedPositioning,
        selectedThemes: selectedContentThemes,
        postsCount: contentQuantity,
        modelAi: aiModel as any,
        // Canva Integration Fields
        stylePartnerId: selectedProfile.id, 
        preferredFormat: selectedFormat,
        canvaDesignId: finalCanvaId || undefined,
        // Custom strategic parameters for the calendar
        strategicObjective: strategicObjectives,
        campaignFocus: campaignFocus,
        toneOfVoice: toneOfVoice,
      }, selectedProfile.partnerId);
      router.push(`/dashboard/projects/${projectId}?autoGenerate=true${selectedProfile.partnerId ? `&partnerId=${selectedProfile.partnerId}` : ''}`);
    } catch (error) {
      console.error('Error creating project:', error);
      showComunic('Erro ao criar projeto. Tente novamente.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // --- RENDERERS ---

  const renderStep1_Partner = () => (
    <div className="space-y-4 animate-fade-in">
      <div className="text-start mb-8">
        <h2 className="text-2xl font-title font-medium text-white">Studio Conteúdo</h2>
        <p className="text-gray-400 font-sans text-sm">Defina as estratégias para gerar um projeto de conteúdo.</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {selectedPartnerId && profiles.length > 0 && (
          <>
            <div className="animate-in fade-in slide-in-from-top-4 duration-500 mb-2">
               <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/5 rounded-md flex items-center justify-center border border-white/10">
                     <Target className="w-5 h-5 text-brand-red" />
                  </div>
                  <div>
                     <p className="text-xs font-title font-semibold text-brand-red uppercase tracking-widest">Projeto Vinculado</p>
                     <h3 className="text-sm font-title font-semibold text-white">{selectedProfile?.name}</h3>
                  </div>
               </div>
            </div>

            <div className="p-6 bg-[#0a0a0a] border border-white/10 rounded-md space-y-6 shadow-sm">
              <h3 className="text-md font-title font-medium text-white pb-2">
                ESTRATÉGIA CONTEÚDO
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-title text-white mb-1.5 uppercase tracking-wide">
                    Nome PROJETO
                  </label>
                  <input
                    type="text"
                    placeholder="Cronograma do Mês"
                    value={campaignName}
                    onChange={(e) => setCampaignName(e.target.value)}
                    className="w-full p-3 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red/50 focus:border-brand-red outline-none text-xs md:text-sm bg-black/50 font-medium text-white placeholder-gray-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-title text-white mb-1.5 uppercase tracking-wide">
                    Quantidade
                  </label>
                  <select
                    value={contentQuantity}
                    onChange={(e) => setContentQuantity(Number(e.target.value))}
                    className="w-full p-3 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red/50 focus:border-brand-red outline-none text-xs md:text-sm bg-black/50 font-medium text-white cursor-pointer animate-none"
                  >
                    <option value={5}>5 Conteúdos</option>
                    <option value={10}>10 Conteúdos</option>
                    <option value={15}>15 Conteúdos</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-title text-white mb-1.5 uppercase tracking-wide">
                  DEFINIR ASSUNTO:
                </label>
                <input
                  type="text"
                  placeholder="Ex: Lançamento do novo produto X com frete grátis..."
                  value={campaignFocus}
                  onChange={(e) => setCampaignFocus(e.target.value)}
                  className="w-full p-3 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red/50 focus:border-brand-red outline-none text-xs md:text-sm bg-black/50 font-medium text-white placeholder-gray-600"
                />
              </div>

              <div className="pt-4 border-t border-white/10">
                <label className="block text-xs font-title text-white mb-2.5 uppercase tracking-wide flex justify-between items-end">
                  <span>Objetivo Estratégico</span>
                  <span className="text-[10px] text-gray-400 font-medium normal-case">Selecione até 3 opções ({strategicObjectives.length}/3)</span>
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {objectives.map((obj) => {
                    const isSelected = strategicObjectives.includes(obj.title);
                    return (
                      <button
                        key={obj.title}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            setStrategicObjectives(prev => prev.filter(item => item !== obj.title));
                          } else {
                            if (strategicObjectives.length < 3) {
                              setStrategicObjectives(prev => [...prev, obj.title]);
                            } else {
                              showComunic('Você já selecionou 3 objetivos estratégicos. Remova um para adicionar outro.', 'error');
                            }
                          }
                        }}
                        className={`p-3 rounded-md border text-left transition-all relative overflow-hidden ${
                          isSelected
                            ? 'border-brand-red bg-brand-red/10'
                            : 'border-white/10 bg-white/10 hover:bg-white/15 hover:border-white/20'
                        } ${!isSelected && strategicObjectives.length >= 3 ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        {isSelected && (
                          <div className="absolute top-3 right-3">
                            <Check className="w-4 h-4 text-brand-red" />
                          </div>
                        )}
                        <h4 className={`font-title font-medium uppercase text-xs mb-1 ${isSelected ? 'text-brand-red' : 'text-white'}`}>{obj.title}</h4>
                        <p className="text-[11px] font-sans text-gray-400 leading-relaxed pr-4">{obj.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pb-8">
                <label className="block text-xs font-title text-white mb-1.5 uppercase tracking-wide">
                  DEFINIR COMUNICAÇÃO:
                </label>
                <select
                  value={toneOfVoice}
                  onChange={(e) => setToneOfVoice(e.target.value)}
                  className="w-full p-3 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red/50 focus:border-brand-red outline-none text-xs md:text-sm bg-black/50 font-medium text-white cursor-pointer animate-none"
                >
                  <option value="">Selecionar tom de voz...</option>
                  <option value="Formal e Sóbrio">Formal e Sóbrio</option>
                  <option value="Informativo e Acessível">Informativo e Acessível</option>
                  <option value="Analítico e Questionador">Analítico e Questionador</option>
                  <option value="Descontraído e Humorado">Descontraído e Humorado</option>
                  <option value="Inspirador e Motivacional">Inspirador e Motivacional</option>
                  <option value="Persuasivo e Vendedor">Persuasivo e Vendedor</option>
                  <option value="Educativo e Didático">Educativo e Didático</option>
                </select>
              </div>
            </div>
          </>
        )}

        {selectedPartnerId && profiles.length === 0 && !loading && (
          <div className="p-6 bg-[#0a0a0a] border border-white/10 rounded-md shadow-sm flex flex-col items-center text-center">
             <LayoutGrid className="w-8 h-8 text-gray-600 mb-2" />
             <p className="text-sm font-title text-gray-400 mb-4">Este cliente ainda não possui uma estratégia cadastrada.</p>
             <Link href={`/dashboard/partners?partnerId=${selectedPartnerId}`}>
               <button className="px-6 py-2 bg-white/5 border border-white/10 text-white rounded-md text-xs font-title hover:bg-white/10 transition-all">
                 Criar Estratégia
               </button>
             </Link>
          </div>
        )}
      </div>

      <div className="flex justify-end mt-8">
        <button
          onClick={handleGenerateThemes}
          disabled={!selectedProfile || loading}
          className="flex items-center gap-2 px-8 py-3 bg-brand-red text-white font-title rounded-md hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {loading ? 'Gerando Temas...' : 'Continuar'}
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );


  const renderStep3_Themes = () => (
    <div className="space-y-4 animate-fade-in">
      <div className="text-start mb-8">
        <h2 className="text-2xl font-title font-medium text-white mb-1">Selecione 5 Temas</h2>
        <p className="text-gray-400 font-sans text-sm">Selecione os temas que deseja abordar no seu cronograma de conteúdo.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {themeOptions.map((theme, idx) => {
          const isSelected = selectedContentThemes.includes(theme);
          return (
            <button
              key={idx}
              onClick={() => {
                if (isSelected) {
                  setSelectedContentThemes(prev => prev.filter(t => t !== theme));
                } else if (selectedContentThemes.length < 5) {
                  setSelectedContentThemes(prev => [...prev, theme]);
                }
              }}
              className={`p-4 rounded-md border text-left transition-all flex items-center justify-between ${
                isSelected
                  ? 'border-brand-red/50 bg-brand-red/20'
                  : 'border-white/10 bg-white/10 hover:border-brand-red/50'
              } ${!isSelected && selectedContentThemes.length >= 5 ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <span className={`font-sans text-sm ${isSelected ? 'text-white' : 'text-white'}`}>{theme}</span>
              {isSelected && <Check className="w-6 h-6 text-white" />}
            </button>
          );
        })}
      </div>

      <div className="flex justify-between mt-8">
        <button onClick={() => setCurrentStep(1)} className="text-gray-400 font-sans font-medium hover:text-gray-700">
          Voltar
        </button>
        <button
          onClick={() => setCurrentStep(3)}
          disabled={selectedContentThemes.length !== 5}
          className="flex items-center gap-2 px-6 py-3 bg-brand-red/50 hover:bg-brand-red text-white font-sans rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          Continuar
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );

  const renderStep4_Review = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-title font-medium text-white mb-1">Revisão Final</h2>
        <p className="text-gray-400 font-sans text-sm">Confirme os detalhes da sua estratégia antes de gerar o cronograma de conteúdos completo.</p>
      </div>

      <div className="bg-[#0a0a0a] border border-white/10 rounded-md p-6 space-y-4 shadow-sm">
        <div>
          <p className="text-sm font-title text-gray-400 font-medium mb-1.5 uppercase tracking-wide">Nome do Negócio</p>
          <p className="font-sans text-white text-base">{selectedProfile?.name}</p>
        </div>

        <div className="pt-4 border-t border-white/10">
          <p className="text-sm font-title text-gray-400 font-medium mb-1.5 uppercase tracking-wide">Nome Projeto</p>
          <p className="font-sans text-white text-base">{campaignName}</p>
        </div>

        <div className="pt-4 border-t border-white/10">
          <p className="text-sm font-title text-gray-400 font-medium mb-1.5 uppercase tracking-wide">Conteúdos</p>
          <p className="font-sans text-white text-sm">{contentQuantity}</p>
        </div>

        <div className="pt-4 border-t border-white/10">
          <p className="text-sm font-title text-gray-400 font-medium mb-1.5 uppercase tracking-wide">Objetivo</p>
          <ul className="list-disc list-inside font-sans text-white text-sm">
            {strategicObjectives.map(obj => <li key={obj}>{obj}</li>)}
          </ul>
        </div>

        <div className="pt-4 border-t border-white/10">
          <p className="text-xs font-title text-gray-400 font-medium mb-2 uppercase tracking-wide">Temas</p>
          <ul className="list-disc list-inside font-sans text-white text-sm space-y-1 mt-1 font-medium">
            {selectedContentThemes.map(t => <li key={t}>{t}</li>)}
          </ul>
        </div>
      </div>

      <div className="flex justify-between mt-8 mb-1">
        <button onClick={() => setCurrentStep(2)} className="text-gray-400 font-sans hover:text-gray-700">
          Voltar
        </button>
        <button
          onClick={handleCreateProject}
          disabled={loading}
          className="flex items-center gap-2 px-8 py-3 bg-brand-red/50 hover:bg-brand-red text-white font-sans rounded-md hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {loading ? 'Criando Projeto...' : 'Gerar Conteúdo'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen p-2 pb-40">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/dashboard/studio" className="p-2 hover:bg-white/10 rounded-md transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-400" />
          </Link>
          <h1 className="text-sm font-medium font-title text-white">Voltar</h1>
        </div>

        {/* Progress Steps */}
        <div className="flex justify-between mb-12 relative">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-white/15 -z-10" />
          {STEPS.map((step) => {
            const Icon = step.icon;
            const isActive = currentStep >= step.id;
            const isCurrent = currentStep === step.id;
            
            return (
              <div key={step.id} className="flex flex-col items-center gap-2 bg-transparent px-2">
                <div className={`
                  w-10 h-10 rounded-md border-2 border-white/10 flex items-center justify-center transition-all
                  ${isActive ? 'bg-brand-red text-white' : 'bg-black text-gray-400'}
                  ${isCurrent ? 'ring-4 ring-brand-red/10' : ''}
                `}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className={`text-sm font-title font-medium ${isActive ? 'text-white' : 'text-gray-400'}`}>
                  {step.name}
                </span>
              </div>
            );
          })}
        </div>

        {/* Content */}
        <div className="min-h-[400px]">
          {currentStep === 1 && renderStep1_Partner()}
          {currentStep === 2 && renderStep3_Themes()}
          {currentStep === 3 && renderStep4_Review()}
        </div>
      </div>
    </div>
  );
}

export default function NewProjectPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-red"></div>
      </div>
    }>
      <NewProjectContent />
    </Suspense>
  );
}
