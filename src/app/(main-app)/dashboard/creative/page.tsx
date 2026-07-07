'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { getFunctions, httpsCallable } from "firebase/functions";
import { getApp } from "firebase/app";

// Componentes
import { MetricsBar } from '@/components/StyleTheme-UI/Creative-UI/MetricsBar';
import { ConfigCriativo } from '@/components/StyleTheme-UI/Creative-UI/ConfigCriativo';
import { ImageGenerator } from '@/components/StyleTheme-UI/Creative-UI/ImageGenerator';
import { StudioEdition } from '@/components/StyleTheme-UI/Creative-UI/StudioEdition';
import { AIConfigModal } from '@/components/StyleTheme-UI/Creative-UI/AIConfigModal';
import { ClientStyleModal } from '@/components/StyleTheme-UI/Creative-UI/StyleIDModal';
import { CreatePostCraft } from '@/components/StyleTheme-UI/Studio-UI/CreatePostCraft';
import { TitleModal } from '@/components/StyleTheme-UI/Layout-UI/TitleModal';
import { Sliders, Building2, Palette, Plus} from 'lucide-react';

// Hooks e Serviços
import { useAuth } from '@/providers/auth-provider';
import { studioService } from '@/services/studioService';
import { ACCESS_LIMITS, AccessLevel } from '@/lib/constants';

// Tipos
import { GenerationParams, GeneratedImage } from '@/types';


function CreativePageContent() {
  const searchParams = useSearchParams();
  const initialContext = searchParams.get('context') || '';
  const initialLegenda = searchParams.get('legenda') || '';
  const { user, userProfile } = useAuth();
  
  // Estados
  const [generatedCount, setGeneratedCount] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentImage, setCurrentImage] = useState<string | string[] | undefined>(undefined);
  const [currentGroupId, setCurrentGroupId] = useState<number | undefined>(undefined);
  const [history, setHistory] = useState<GeneratedImage[]>([]);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [isStyleModalOpen, setIsStyleModalOpen] = useState(false);
  
  // Modals for History Edit & Create Post
  const [isHistoryEditModalOpen, setIsHistoryEditModalOpen] = useState(false);
  const [openExtractInitially, setOpenExtractInitially] = useState(false);
  const [selectedHistoryImage, setSelectedHistoryImage] = useState<GeneratedImage | null>(null);
  
  const [isCreatePostModalOpen, setIsCreatePostModalOpen] = useState(false);
  const [createPostImages, setCreatePostImages] = useState<any[]>([]);
  const [createPostData, setCreatePostData] = useState<{prompt?: string, legenda?: string}>({});

  const [clientStyle, setClientStyle] = useState<any>(null);
  const [selectedProfileId, setSelectedProfileId] = useState<string>('main');
  
  const partnerIdFromQuery = searchParams.get('partnerId');
  const [selectedPartnerId, setSelectedPartnerId] = useState<string>(partnerIdFromQuery || '');
  const [assignedPartners, setAssignedPartners] = useState<{id: string, nome_empresa: string}[]>([]);


  // Calculate Total Limit
  const accessLevel = (userProfile?.access_level || 'collaborator') as AccessLevel;
  const totalLimit = ACCESS_LIMITS[accessLevel]?.images || 100;



  // Carregar dados iniciais
  useEffect(() => {
    const fetchData = async () => {
      if (user) {
        try {
          const partners = await studioService.getAssignedPartners(userProfile);
          setAssignedPartners(partners);

          const userImages = await studioService.getUserImages(user.uid, selectedPartnerId || undefined); 
          setHistory(userImages);
          
          const imagesCount = await studioService.getUserMonthlyImagesCount(user.uid);
          setGeneratedCount(imagesCount);
        } catch (error) {
          console.error('Error fetching data:', error);
        }
      }
    };
    fetchData();
  }, [user, userProfile, selectedPartnerId]);

  // Load client style profile when partner changes
  useEffect(() => {
    const loadClientStyle = async () => {
      if (selectedPartnerId) {
        try {
          const profiles = await studioService.getBrandProfilesByPartner(selectedPartnerId);
          let targetProfileId = 'main';
          if (profiles && profiles.length > 0) {
            targetProfileId = profiles[0].id;
          }
          setSelectedProfileId(targetProfileId);

          const styleData = await studioService.getVisualIdentity(selectedPartnerId, targetProfileId);
          setClientStyle(styleData);

          // Check if style sheet is missing any mandatory fields
          const isComplete = styleData && 
            styleData.fontHeading && 
            styleData.fontBody && 
            styleData.primaryColor && 
            styleData.colorBackground && 
            styleData.colorTexto;

          if (!isComplete) {
            // Auto-open modal if style profile is incomplete for the selected client
            setIsStyleModalOpen(true);
          }
        } catch (error) {
          console.error('Error loading client style guide:', error);
          setClientStyle(null);
        }
      } else {
        setClientStyle(null);
        setSelectedProfileId('main');
      }
    };
    loadClientStyle();
  }, [selectedPartnerId]);

  const handleSaveStyleSuccess = (updatedStyle: any) => {
    setClientStyle(updatedStyle);
  };

  // --- A Lógica Principal de Geração ---
  const handleGenerate = async (params: GenerationParams) => {
    // 1. Validações prévias
    if (!user) {
      alert("Você precisa estar logado.");
      return;
    }

    if (generatedCount >= totalLimit && accessLevel !== 'adm_master') {
      alert(`Limite atingido: Você já gerou ${generatedCount} imagens este mês.`);
      return;
    }



    setIsGenerating(true);
    setCurrentImage(undefined); // Limpa preview anterior para mostrar loading
    setCurrentGroupId(undefined);

    try {
      // 2. Obter Token de Autenticação
      const token = await (user as any).getIdToken();
      
      console.log("Iniciando geração via Cloud Function (generateImageSocialMedia)...", params);

      // 3. Chamada à Cloud Function Firebase
      const app = getApp();
      const functions = getFunctions(app, "southamerica-east1");
      const generateImageFn = httpsCallable(functions, "generateImageSocialMedia", { timeout: 300000 });

      const result = await generateImageFn({
        ...params,
        partnerId: selectedPartnerId || undefined,
        modelAi: (userProfile as any)?.defaultModelAi || 'gemini-2.5-flash-image',
        clientStyle: selectedPartnerId ? clientStyle : undefined,
        legenda: initialLegenda || undefined
      });

      const data = result.data as any;

      if (!data.success) {
        throw new Error(data.error || 'Falha na geração pela Cloud Function');
      }

      if (data.imageUrls && data.imageUrls.length > 1) {
        const newImage: GeneratedImage = {
          id: Math.random().toString(36).substring(7),
          url: data.imageUrls,
          prompt: params.prompt,
          createdAt: new Date(),
          isCarousel: true
        };
        
        for (let i = 0; i < data.imageUrls.length; i++) {
            await studioService.incrementImageUsage(user.uid, selectedPartnerId || undefined);
        }
        
        setHistory(prev => [newImage, ...prev]);
        setCurrentImage(data.imageUrls);
        setCurrentGroupId(data.groupId);
        setGeneratedCount(prev => prev + data.imageUrls.length);
      } else {
        const newImage: GeneratedImage = {
          id: data.imageId || Math.random().toString(36).substring(7),
          url: data.imageUrl,
          prompt: params.prompt,
          createdAt: new Date(),
        };

        // 4. Atualiza UI e Incrementa Uso no DB
        await studioService.incrementImageUsage(user.uid, selectedPartnerId || undefined);
        
        setHistory(prev => [newImage, ...prev]);
        setCurrentImage(newImage.url);
        setCurrentGroupId(data.groupId);
        setGeneratedCount(prev => prev + 1);
      }

    } catch (error: any) {
      console.error('Error generating image:', error);
      alert(error.message || 'Erro ao gerar imagem.');
    } finally {
      setIsGenerating(false);
    }

  };

  const handleSelectHistory = (image: GeneratedImage) => {
    setCurrentImage(image.url);
    setCurrentGroupId(image.groupId);
  };


  const handleEditHistory = (image: GeneratedImage) => {
    setSelectedHistoryImage(image);
    setOpenExtractInitially(false);
    setIsHistoryEditModalOpen(true);
  };

  const handleExtractStyleHistory = (image: GeneratedImage) => {
    setSelectedHistoryImage(image);
    setOpenExtractInitially(true);
    setIsHistoryEditModalOpen(true);
  };

  const handleArchive = (id: string) => {
    setHistory(prev => prev.filter(img => img.id !== id));
  };

  const handleCreatePostFromPreview = () => {
    if (!currentImage) return;
    const urls = Array.isArray(currentImage) ? currentImage : [currentImage];
    setCreatePostImages(urls.map((url, i) => ({ id: `img-${i}`, type: 'url', url })));
    setCreatePostData({ prompt: initialContext, legenda: initialLegenda });
    setIsCreatePostModalOpen(true);
  };

  const handleCreatePostFromHistory = (img: GeneratedImage) => {
    const urls = Array.isArray(img.url) ? img.url : [img.url];
    setCreatePostImages(urls.map((url, i) => ({ id: `img-${i}`, type: 'url', url })));
    setCreatePostData({ prompt: img.prompt, legenda: img.legenda });
    setIsCreatePostModalOpen(true);
  };

  const handleCreatePostMulti = (urls: string[], prompt: string, legenda: string) => {
    setCreatePostImages(urls.map((url, i) => ({ id: `img-${i}`, type: 'url', url })));
    setCreatePostData({ prompt, legenda });
    setIsCreatePostModalOpen(true);
  };

  return (
    <>
      {/* Header Texts & Top Layout */}
      <TitleModal
        title="Studio Design"
      />
      <div className="space-y-6 md:space-y-8 pb-12 pt-6 md:pt-8 px-4 md:px-8 animate-fade-in text-white relative z-10 w-full">

      <div className="grid grid-cols-12 gap-3 md:gap-6 lg:h-[calc(100vh-200px)]">
        {/* Painel Esquerdo: Controles */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-3 md:gap-6 h-auto lg:h-full lg:min-h-0">
          <div id="image-generator-form" className="flex-1 lg:min-h-0">
              <ImageGenerator 
                onGenerate={handleGenerate} 
                isGenerating={isGenerating}
                initialContext={initialContext}
                postTitle={searchParams.get('postTitle') || undefined}
                postContent={searchParams.get('postContent') || undefined}
                clientStyle={selectedPartnerId ? clientStyle : undefined}
                onOpenStyleModal={() => setIsStyleModalOpen(true)}
                onOpenAIConfigModal={() => setIsAIModalOpen(true)}
                projectId={searchParams.get('projectId') || undefined}
                postId={searchParams.get('postId') || undefined}
                partnerId={selectedPartnerId || undefined}
                assignedPartners={assignedPartners}
                setPartnerId={setSelectedPartnerId}
              />
          </div>
        </div>

        {/* Lado Direito: Studio Edition (Preview + Historico Lateral) */}
        <div className="col-span-12 lg:col-span-8 h-auto lg:h-full lg:min-h-0">
          <StudioEdition
            history={history}
            currentImage={currentImage}
            isGenerating={isGenerating}
            clientName={assignedPartners.find(p => p.id === selectedPartnerId)?.nome_empresa || "Uso Pessoal"}
            partnerId={selectedPartnerId}
            onSelectHistory={handleSelectHistory}
            onArchive={handleArchive}
            onCreatePostMulti={handleCreatePostMulti}
            onEdit={handleEditHistory}
            onExtractStyle={handleExtractStyleHistory}
          />
        </div>
      </div>
      <ClientStyleModal 
        isOpen={isStyleModalOpen}
        onClose={() => setIsStyleModalOpen(false)}
        partnerId={selectedPartnerId || 'uso-pessoal'}
        profileId={selectedProfileId}
        onSaveSuccess={handleSaveStyleSuccess}
      />
      <AIConfigModal 
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        userProfile={userProfile}
        partnerId={selectedPartnerId}
      />
      
      <ConfigCriativo 
        isOpen={isHistoryEditModalOpen}
        onClose={() => {
          setIsHistoryEditModalOpen(false);
          setSelectedHistoryImage(null);
          setOpenExtractInitially(false);
        }}
        image={selectedHistoryImage}
        partnerId={selectedPartnerId}
        openExtractInitially={openExtractInitially}
      />

      <CreatePostCraft 
        isOpen={isCreatePostModalOpen}
        onClose={() => {
          setIsCreatePostModalOpen(false);
          setCreatePostImages([]);
          setCreatePostData({});
        }}
        partnerId={selectedPartnerId}
        postImages={createPostImages}
        setPostImages={setCreatePostImages}
        generatedPost={{ head: '', tema: '', legend: createPostData.legenda || '' }}
        tema={{ descricao: createPostData.prompt || '', legend_post: createPostData.legenda || '' }}
      />
    </div>
    </>
  );
}

export default function CreativePage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen">Carregando Studio...</div>}>
      <CreativePageContent />
    </Suspense>
  );
}
