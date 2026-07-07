// src\components\themeStyle\DashboardLegendasWidget.tsx

'use client';

import React, { useState, useEffect } from 'react';
import { PenTool, Image as ImageIcon, Loader2, FileText, ImagePlus, TextInitial, Quote } from 'lucide-react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '@/lib/firebase/firebaseConfig';
import { CreatePostCraft } from '@/components/StyleTheme-UI/Studio-UI/CreatePostCraft';
import { CreateEditorialDialog } from '@/components/StyleTheme-UI/Studio-UI/CreateEditorialModal';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/providers/auth-provider';
import { studioService } from '@/services/studioService';
import { CreativePostLegend } from '@/components/StyleTheme-UI/Dashboard-UI/CreativeStudioLegend';
import { FluidSelect } from '@/components/StyleTheme-UI/Dashboard-UI/Select';
import { useComunicUser } from '@/components/StyleTheme-UI/Layout-UI/ComunicUser';
import { PremiumInput } from '@/components/StyleTheme-UI/Layout-UI/UI-Premium/PremiumInput';
import { PremiumTextArea } from '@/components/StyleTheme-UI/Layout-UI/UI-Premium/PremiumTextArea';

export function DashboardLegendasWidget() {
  const { userProfile } = useAuth();
  const { showComunic } = useComunicUser();
  const router = useRouter();
  
  const [partners, setPartners] = useState<{id: string, nome_empresa: string}[]>([]);
  const [selectedPartnerId, setSelectedPartnerId] = useState<string>('');
  
  const [contextText, setContextText] = useState('');
  const [postName, setPostName] = useState('');
  
  const [postImages, setPostImages] = useState<{ id: string, type: 'url' | 'base64', url?: string, base64?: string, mimeType?: string }[]>([]);
  const [showStudioGallery, setShowStudioGallery] = useState(false);
  
  const [studioGroups, setStudioGroups] = useState<any[]>([]);
  const [selectedStudioGroup, setSelectedStudioGroup] = useState<any | null>(null);
  const [loadingGroups, setLoadingGroups] = useState(false);

  const [loading, setLoading] = useState(false);
  const [generatedPost, setGeneratedPost] = useState<{head: string, tema: string, legend: string, cta?: string} | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [editorials, setEditorials] = useState<any[]>([]);
  const [selectedEditorialId, setSelectedEditorialId] = useState<string>('');
  const [isEditorialModalOpen, setIsEditorialModalOpen] = useState(false);

  useEffect(() => {
    if (userProfile) {
      studioService.getAssignedPartners(userProfile).then(setPartners);
    }
  }, [userProfile]);

  useEffect(() => {
    if (selectedPartnerId) {
      studioService.getEditorialsByPartner(selectedPartnerId).then(setEditorials);
      setSelectedEditorialId('');
    } else {
      setEditorials([]);
      setSelectedEditorialId('');
    }
  }, [selectedPartnerId]);

  useEffect(() => {
    if (selectedPartnerId && showStudioGallery && studioGroups.length === 0) {
      setLoadingGroups(true);
      studioService.getGeneratedImageGroups(selectedPartnerId).then(groups => {
        setStudioGroups(groups);
      }).finally(() => {
        setLoadingGroups(false);
      });
    }
  }, [selectedPartnerId, showStudioGallery, studioGroups.length]);

  const handleGenerate = async () => {
    if (!contextText.trim() && postImages.length === 0) return;
    
    setLoading(true);
    setGeneratedPost(null);
    try {
      const payloadImages: { base64: string, mimeType: string }[] = [];
      let slideTexts = '';

      postImages.forEach((img, i) => {
        if (img.type === 'base64') {
          payloadImages.push({ base64: img.base64!, mimeType: img.mimeType! });
        } else if (img.type === 'url') {
          const studioImg = selectedStudioGroup?.images?.find((si: any) => si.url === img.url);
          if (studioImg && (studioImg.refinedPrompt || studioImg.originalPrompt)) {
            slideTexts += `\nSlide ${i+1}: ${studioImg.refinedPrompt || studioImg.originalPrompt}`;
          }
        }
      });

      let finalContextText = contextText;
      if (!finalContextText.trim() && slideTexts) {
        finalContextText = "Crie uma legenda baseada no conteúdo dos slides a seguir.";
      }

      const generateLegendCall = httpsCallable(functions, 'generateLegend');
      const result = await generateLegendCall({
        contextText: finalContextText,
        images: payloadImages.length > 0 ? payloadImages : undefined,
        slideTexts: slideTexts || undefined
      });
      
      const data = result.data as any;
      if (data.success) {
        setGeneratedPost({ head: data.head, tema: data.tema, legend: data.legend, cta: data.cta });
      } else {
        showComunic('Erro ao gerar legenda.', 'error');
      }
    } catch (error) {
      console.error('Erro ao chamar a cloud function:', error);
      showComunic('Erro na geração. Tente novamente.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Widget Header c/ Select de Parceiros */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 card-dark-glass p-4 rounded-2xl shadow-sm relative z-50">
        <div className="flex items-center gap-4">
           <div className="relative w-12 h-12 shrink-0 rounded-lg transition-all duration-300 ease-out border border-white/10 flex items-center justify-center">
             <PenTool className="w-5 h-5 text-brand-red" />
           </div>
           <div>
             <h3 className="text-2xl font-title font-medium leading-tight text-white">
               Comece a criar
             </h3>
             <p className="text-gray-500 font-sans text-[10px] md:text-xs">Selecione o criativo, gere a legenda e salve sua publicação!</p>
           </div>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto z-20 relative">
           
        </div>
      </div>

      {/* Grid Interno do Widget */}
      <div className="grid grid-cols-1 2xl:grid-cols-2 gap-4 flex-1">
        {/* Coluna Esquerda: Inputs */}
        <div className="h-full z-10 relative">
            <CreativePostLegend 
            postName={postName}
            setPostName={setPostName}
            contextText={contextText}
            setContextText={setContextText}
            postImages={postImages}
            setPostImages={setPostImages}
            showStudioGallery={showStudioGallery}
            setShowStudioGallery={setShowStudioGallery}
            selectedPartnerId={selectedPartnerId}
            setPartnerId={(val) => {
              setSelectedPartnerId(val);
              setSelectedStudioGroup(null);
              setPostImages([]);
            }}
            partners={partners}
            loadingGroups={loadingGroups}
            studioGroups={studioGroups}
            selectedStudioGroup={selectedStudioGroup}
            setSelectedStudioGroup={setSelectedStudioGroup}
            onGenerate={handleGenerate}
            loading={loading}
            />
        </div>

        {/* Coluna Direita: Preview */}
        <div className="group card-dark-glass border-white/10 rounded-2xl p-4 md:p-6 relative flex flex-col h-full transition-all shadow-md hover:shadow-lg">
           <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none z-0">
             <div className="absolute top-0 right-0 w-32 h-32 bg-brand-red/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 transition-all duration-500 opacity-0 group-hover:opacity-100"></div>
           </div>

           <div className="flex flex-col sm:flex-row justify-between gap-3 mb-4 pb-4 border-b border-white/20 relative z-50">
              <div className="flex items-center gap-3">
                
                 
               </div>
            </div>
           
           <div className="flex-1 relative z-10 flex flex-col min-h-[250px]">
              {loading ? (
                 <div className="flex-1 flex flex-col items-center justify-center opacity-70">
                    <Loader2 className="w-8 h-8 text-brand-red animate-spin mb-4" />
                    <p className="text-sm font-title text-gray-400">Gerando legenda...</p>
                 </div>
              ) : generatedPost ? (
                 <div className="flex-1 space-y-6 flex flex-col">
                    <div className="space-y-1">
                      <PremiumInput 
                        label="Título"
                        value={generatedPost.head}
                        onChange={(e) => setGeneratedPost({...generatedPost, head: e.target.value})}
                      />
                    </div>
                    <div className="space-y-1 flex-1 flex flex-col">
                      <PremiumTextArea 
                        label="Sugestão Legenda"
                        value={generatedPost.legend}
                        onChange={(e) => setGeneratedPost({...generatedPost, legend: e.target.value})}
                        className="flex-1"
                        style={{ minHeight: '150px' }}
                      />
                    </div>
                    {generatedPost.cta && (
                      <div className="space-y-1 flex-1 flex flex-col">
                        <PremiumTextArea 
                          label="Call to Action (CTA)"
                          value={generatedPost.cta}
                          onChange={(e) => setGeneratedPost({...generatedPost, cta: e.target.value})}
                          style={{ minHeight: '80px' }}
                        />
                      </div>
                    )}
                 </div>
              ) : (
                 <div className="flex-1 flex bg-[#151515] flex-col items-center justify-center opacity-80">
                    <TextInitial className="w-8 h-8 text-gray-400 mb-3 animate-pulse" />
                    <p className="text-center font-title text-white text-sm">
                      Preview Legenda 
                    </p>
                   
                 </div>
              )}
           </div>
 
           {generatedPost && (
             <div className="mt-4 pt-4 border-t border-white/10 relative z-10 flex gap-2">
                <button 
                  onClick={handleGenerate}
                  className="flex-1 text-xs font-title text-white bg-white/5 hover:bg-white/10 border border-brand-red/50 px-2 py-2 rounded-md transition-all"
                >
                  Gerar Novamente
                </button>
                <button 
                  onClick={() => setIsModalOpen(true)}
                  className="flex-1 text-xs font-title text-white bg-brand-red hover:bg-brand-red/80 hover:brightness-110 px-2 py-2 rounded-md transition-all"
                >
                  Salvar Publicação
                </button>
             </div>
           )}
        </div>
      </div>

      <CreatePostCraft 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        partnerId={selectedPartnerId}
        generatedPost={generatedPost}
        postImages={postImages}
        setPostImages={setPostImages}
        selectedStudioGroup={selectedStudioGroup}
        initialEditorialId={selectedEditorialId}
        onSuccess={() => {
          setGeneratedPost(null);
          setContextText('');
          setPostName('');
          setPostImages([]);
          setSelectedStudioGroup(null);
        }}
      />

      <CreateEditorialDialog 
        isOpen={isEditorialModalOpen}
        onClose={() => setIsEditorialModalOpen(false)}
        partnerId={selectedPartnerId}
        onSuccess={(newId) => {
          studioService.getEditorialsByPartner(selectedPartnerId).then(data => {
            setEditorials(data);
            setSelectedEditorialId(newId);
          });
        }}
      />
    </div>
  );
}
