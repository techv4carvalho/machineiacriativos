// ConfigCriativo.tsx - Configuração de Criativo
'use client'
import React from 'react';
import { X, Download, Plus, Sparkles, ArrowRight, Check, Repeat, Copy, ArrowUpRight, ChevronLeft, ChevronRight, Wand2, SlidersHorizontal } from 'lucide-react';
import Image from 'next/image';
import { GeneratedImage } from '@/types';
import JSZip from 'jszip';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/providers/auth-provider';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { getApp } from 'firebase/app';
import { NotificationModal, NotificationType } from '@/components/StyleTheme-UI/Layout-UI/NotificationModal';
import { CreatePostCraft } from '@/components/StyleTheme-UI/Studio-UI/CreatePostCraft';
import { CanvaLoginModal } from '@/components/StyleTheme-UI/Creative-UI/CanvaLoginModal';
import { studioService } from '@/services/studioService';

interface ConfigCriativoProps {
  isOpen: boolean;
  onClose: () => void;
  image: GeneratedImage | null;
  partnerId?: string;
  openExtractInitially?: boolean;
}

export function ConfigCriativo({ isOpen, onClose, image, partnerId, openExtractInitially }: ConfigCriativoProps) {
  const router = useRouter();
  const { user } = useAuth();
  
  // States - Modal/Features
  const [notification, setNotification] = React.useState<{isOpen: boolean, type: NotificationType, title: string, message: string} | null>(null);
  const [isCreatePostOpen, setIsCreatePostOpen] = React.useState(false);
  const [selectedPostImages, setSelectedPostImages] = React.useState<any[]>([]);
  const [canvaLoadingId, setCanvaLoadingId] = React.useState<string | null>(null);
  const [isCanvaLoginOpen, setIsCanvaLoginOpen] = React.useState(false);
  const [pendingCanvaUrl, setPendingCanvaUrl] = React.useState<string | null>(null);
  const [isStyleModalOpen, setIsStyleModalOpen] = React.useState(false);
  const [styleNameInput, setStyleNameInput] = React.useState('');
  const [isExtractingStyle, setIsExtractingStyle] = React.useState(false);

  // States - Layout & Selection
  const [selectedImages, setSelectedImages] = React.useState<number[]>([]);
  const [previewIndex, setPreviewIndex] = React.useState<number>(0);

  // States - REGENERATE
  const [savedStyles, setSavedStyles] = React.useState<any[]>([]);
  const [regenerateModalOpen, setRegenerateModalOpen] = React.useState(false);
  const [regenerateSlideIndex, setRegenerateSlideIndex] = React.useState<number | null>(null);
  const [regenerateInstructions, setRegenerateInstructions] = React.useState('');
  const [regenerateStyle, setRegenerateStyle] = React.useState('');
  const [regenerateSlideCount, setRegenerateSlideCount] = React.useState<number>(1);
  const [isRegenerating, setIsRegenerating] = React.useState(false);
  const [extractedStyleName, setExtractedStyleName] = React.useState<string | null>(null);
  const [generatedGroupId, setGeneratedGroupId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!isOpen) {
      setNotification(null);
      setExtractedStyleName(null);
      setSelectedImages([]);
      setPreviewIndex(0);
    } else {
      if (image) {
        const imageArray = Array.isArray(image.url) ? image.url : [image.url];
        setSelectedImages(imageArray.map((_, i) => i));
      } else {
        setSelectedImages([0]);
      }
      setPreviewIndex(0);
      if (openExtractInitially) {
        setIsStyleModalOpen(true);
      }
    }
  }, [isOpen, openExtractInitially, image]);

  React.useEffect(() => {
    if (isOpen) {
      studioService.getStyleDesigns(partnerId || 'uso-pessoal').then(styles => {
        setSavedStyles(styles || []);
      }).catch(console.error);
    }
  }, [isOpen, partnerId]);

  if (!isOpen || !image) return null;

  const imagesArray = Array.isArray(image.url) ? image.url : [image.url];
  const isCarousel = imagesArray.length > 1;

  const toggleSelection = (index: number) => {
    setSelectedImages(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const handleDownloadSelected = async () => {
    if (selectedImages.length === 0) return;

    if (selectedImages.length === 1) {
      // Baixar única
      const index = selectedImages[0];
      const url = imagesArray[index];
      try {
        const response = await fetch(`/api/proxy-image?url=${encodeURIComponent(url)}`);
        if (!response.ok) throw new Error('Network response was not ok');
        const blob = await response.blob();
        const blobUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = `criativo-${index + 1}.png`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(blobUrl);
        document.body.removeChild(a);
      } catch (err) {
        console.error('Erro no download:', err);
        setNotification({
          isOpen: true,
          type: 'warning',
          title: 'Download Alternativo',
          message: 'A imagem será aberta em uma nova aba para salvar manualmente.'
        });
        window.open(url, '_blank');
      }
    } else {
      // Baixar ZIP das selecionadas
      try {
        const zip = new JSZip();
        const promises = selectedImages.map(async (index) => {
          const url = imagesArray[index];
          const response = await fetch(`/api/proxy-image?url=${encodeURIComponent(url)}`);
          if (!response.ok) throw new Error('Network response was not ok');
          const blob = await response.blob();
          zip.file(`slide-${index + 1}.png`, blob);
        });
        await Promise.all(promises);
        const content = await zip.generateAsync({ type: 'blob' });
        const zipUrl = window.URL.createObjectURL(content);
        const a = document.createElement('a');
        a.href = zipUrl;
        a.download = `carrossel-selecao.zip`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(zipUrl);
        document.body.removeChild(a);
      } catch (err) {
        console.error('Erro no ZIP:', err);
        setNotification({
          isOpen: true,
          type: 'warning',
          title: 'Download ZIP Indisponível',
          message: 'As imagens serão abertas em novas abas.'
        });
        selectedImages.forEach((index, i) => {
          setTimeout(() => {
            window.open(imagesArray[index], '_blank');
          }, i * 500);
        });
      }
    }
  };

  const handleCreatePostAction = () => {
    if (selectedImages.length === 0) return;
    const urls = selectedImages.map(idx => imagesArray[idx]);
    setSelectedPostImages(urls.map(u => ({ id: Math.random().toString(36).substring(7), type: 'url', url: u })));
    setIsCreatePostOpen(true);
  };

  const handleCreateCarouselAction = () => {
    if (imagesArray.length === 0) return;
    setSelectedPostImages(imagesArray.map(u => ({ id: Math.random().toString(36).substring(7), type: 'url', url: u })));
    setIsCreatePostOpen(true);
  };

  const handleOpenInCanvaAction = async () => {
    if (selectedImages.length === 0) return;
    if (!user) {
      setNotification({ isOpen: true, type: 'warning', title: 'Aviso', message: 'Você precisa estar logado para usar o Canva.' });
      return;
    }

    const currentUrl = imagesArray[selectedImages[0]]; // Envia a primeira selecionada

    try {
      setCanvaLoadingId(currentUrl);
      const app = getApp();
      const functions = getFunctions(app, 'southamerica-east1');
      
      const uploadFn = httpsCallable(functions, 'uploadAssetToCanva');
      const createDesignFn = httpsCallable(functions, 'createCanvaDesignFromAsset');

      const uploadRes = await uploadFn({ imageUrl: currentUrl });
      const uploadData = uploadRes.data as any;
      if (!uploadData.success) {
        throw new Error(uploadData.error || "Erro no upload pro Canva");
      }
      
      const designRes = await createDesignFn({ 
        assetId: uploadData.asset.id,
        width: 1080,
        height: 1080
      });
      const designData = designRes.data as any;
      
      if (designData.success && designData.design?.url) {
        window.open(designData.design.url, '_blank');
      } else {
        throw new Error("Erro ao criar design.");
      }
      
    } catch (error: any) {
      console.error('Erro na integração do Canva:', error);
      const msg = error.message || "";
      if (msg.includes('Usuário não possui integração com o Canva conectada') || msg.includes('Usuário não encontrado')) {
        setPendingCanvaUrl(currentUrl);
        setIsCanvaLoginOpen(true);
      } else {
        setNotification({ isOpen: true, type: 'error', title: 'Erro', message: 'Erro ao conectar com o Canva. Tente novamente.' });
      }
    } finally {
      setCanvaLoadingId(null);
    }
  };

  const handleRegenerateAction = () => {
    const targetIndex = selectedImages.length > 0 ? selectedImages[0] : 0;
    setRegenerateSlideIndex(targetIndex);
    setRegenerateModalOpen(true);
  };

  const handleExtractStyle = async () => {
    if (!styleNameInput.trim()) {
      setNotification({ isOpen: true, type: 'warning', title: 'Aviso', message: 'Por favor, insira um nome para o estilo.' });
      return;
    }
    setIsExtractingStyle(true);
    try {
      let prompts: string[] = [];
      if (image.groupId) {
        const groups = await studioService.getGeneratedImageGroups(partnerId || 'uso-pessoal');
        const group = groups.find(g => String(g.groupId) === String(image.groupId));
        if (group && group.images) {
          prompts = group.images.map((img: any) => img.refinedPrompt || img.originalPrompt || img.prompt).filter(Boolean);
        }
      }
      
      if (prompts.length === 0) {
        prompts = [image.prompt];
      }

      const app = getApp();
      const functions = getFunctions(app, 'southamerica-east1');
      const extractStyleCall = httpsCallable(functions, 'extractStyleSpec');
      
      const result = await extractStyleCall({ prompts, styleName: styleNameInput });
      const data = result.data as any;
      
      if (!data.success) throw new Error(data.error);

      await studioService.saveStyleDesign(partnerId || 'uso-pessoal', data.styleName, data.styleSpec);
      setExtractedStyleName(data.styleName);
      setNotification({ isOpen: true, type: 'success', title: 'Sucesso', message: 'Style Spec extraído e salvo com sucesso!' });
      setIsStyleModalOpen(false);
      setStyleNameInput('');
      
      studioService.getStyleDesigns(partnerId || 'uso-pessoal').then(styles => {
        setSavedStyles(styles || []);
      }).catch(console.error);

    } catch (err: any) {
      console.error(err);
      setNotification({ isOpen: true, type: 'error', title: 'Erro', message: err.message || 'Erro ao extrair estilo.' });
    } finally {
      setIsExtractingStyle(false);
    }
  };

  const handleRegenerate = async (isCarouselGen: boolean) => {
    if (!regenerateInstructions.trim()) {
      setNotification({ isOpen: true, type: 'warning', title: 'Aviso', message: 'Por favor, insira as instruções de ajuste.' });
      return;
    }

    setIsRegenerating(true);
    try {
      const app = getApp();
      const functions = getFunctions(app, 'southamerica-east1');
      
      let originalPrompt = image.prompt;
      if (image.groupId) {
        const groups = await studioService.getGeneratedImageGroups(partnerId || 'uso-pessoal');
        const group = groups.find(g => String(g.groupId) === String(image.groupId));
        if (group && group.images && regenerateSlideIndex !== null && group.images[regenerateSlideIndex]) {
          const imgData = group.images[regenerateSlideIndex];
          originalPrompt = imgData.refinedPrompt || imgData.originalPrompt || imgData.prompt || originalPrompt;
        }
      }

      const regenerateCall = httpsCallable(functions, 'regeneratePrompt');
      const regenResult = await regenerateCall({
        originalPrompt,
        instructions: regenerateInstructions,
        style: regenerateStyle
      });
      const regenData = regenResult.data as any;
      if (!regenData.success) throw new Error(regenData.error || 'Erro ao reescrever prompt.');

      const newPrompt = regenData.newPrompt;

      let clientStyle: any = undefined;
      if (partnerId) {
         const profiles = await studioService.getBrandProfiles(partnerId);
         if (profiles.length > 0) {
           const mainProfile = profiles.find(p => p.id === 'main') || profiles[0];
           clientStyle = await studioService.getVisualIdentity(partnerId, mainProfile.id);
         }
      }

      const generateImageFn = httpsCallable(functions, "generateImageSocialMedia", { timeout: 300000 });
      const genResult = await generateImageFn({
        prompt: newPrompt,
        style: regenerateStyle || clientStyle?.styleSpec || 'Estilo não especificado',
        color: clientStyle?.primaryColor || '#0a0a0a',
        size: '1080x1080',
        language: 'pt-br',
        quantity: isCarouselGen ? (regenerateSlideCount > 1 ? regenerateSlideCount : 4) : 1,
        partnerId: partnerId,
        modelAi: 'gemini-3.5-flash',
        clientStyle: clientStyle,
      });

      const genData = genResult.data as any;
      if (!genData.success) throw new Error(genData.error || 'Falha ao Studio Design.');

      setGeneratedGroupId(genData.groupId || 'success');
      setRegenerateInstructions('');
      setRegenerateStyle('');
    } catch (err: any) {
      console.error(err);
      setNotification({ isOpen: true, type: 'error', title: 'Erro', message: err.message || 'Erro ao tentar regenerar a imagem.' });
    } finally {
      setIsRegenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 md:p-8 animate-fade-in">
      <div className="absolute inset-0" onClick={onClose}></div>
      
      <div className="bg-[#111] border border-white/10 rounded-2xl md:rounded-3xl shadow-2xl w-full max-w-6xl h-full max-h-[90vh] flex flex-col overflow-hidden relative text-white animate-scale-in">
        
        {/* Top Toolbar */}
        <div className="p-4 border-b border-white/10 flex justify-between items-center bg-black/50 shrink-0">
           <div className="flex items-center gap-4">
             <h2 className="text-base md:text-lg font-medium font-title text-white flex items-center gap-3">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-md bg-black/50 flex items-center justify-center border border-white/10 shrink-0 shadow-inner">
               <SlidersHorizontal className="w-4 h-4 md:w-5 md:h-5 text-gray-400" />
                </div>
                Edição Criativo
             </h2>
             {(extractedStyleName || image.styleName) && (
               <span className="text-[10px] bg-brand-red/20 text-brand-red border border-brand-red/30 px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">
                 {extractedStyleName || image.styleName}
               </span>
             )}
           </div>
           
           <div className="flex flex-wrap items-center gap-2">
              <button onClick={onClose} className="p-1.5 bg-black/50 hover:bg-white/10 border border-white/10 rounded-md transition-colors">
                <X className="w-4 h-4 text-gray-400" />
              </button>
           </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-hidden flex flex-col md:flex-row bg-[#050505]">
          
          {/* Left: Preview Area */}
          <div className="flex-1 p-4 md:p-8 flex items-center justify-center relative border-r border-white/5">
             {/* Simple Background Pattern */}
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:24px_24px]"></div>
             
             {imagesArray.length > 1 && (
                <>
                  <button 
                     onClick={(e) => { e.stopPropagation(); setPreviewIndex(prev => prev > 0 ? prev - 1 : imagesArray.length - 1); }}
                     className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white border border-white/20 transition-all z-30 backdrop-blur-md shadow-lg"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button 
                     onClick={(e) => { e.stopPropagation(); setPreviewIndex(prev => prev < imagesArray.length - 1 ? prev + 1 : 0); }}
                     className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white border border-white/20 transition-all z-30 backdrop-blur-md shadow-lg"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
             )}

             <div className="relative w-full max-w-xl aspect-square bg-black border border-white/5 rounded-xl shadow-2xl overflow-hidden">
                <Image 
                   src={imagesArray[previewIndex] || ''} 
                   alt={`Preview ${previewIndex}`}
                   fill
                   className="object-contain"
                   unoptimized
                />
             </div>
          </div>

          {/* Right: Sidebar Content */}
          <div className="w-full md:w-[380px] bg-[#0A0A0A] flex flex-col overflow-y-auto custom-scrollbar shrink-0">
             
             <div className="p-4 md:p-5">
                <div className="w-full grid grid-cols-2 gap-2 shrink-0 relative z-20 mb-4 pb-4 border-b border-white/5">
                     <button 
                        onClick={() => setIsStyleModalOpen(true)}
                        className="flex items-center justify-center gap-2 p-2 text-xs font-sans text-gray-300 bg-white/5 border border-white/10 hover:text-white hover:bg-white/10 rounded-md transition-all shadow-sm h-[34px]"
                     >
                        <Copy className="w-4 h-4 text-gray-400" /> Clonar Style
                     </button>

                     <button 
                        onClick={handleRegenerateAction}
                        className="flex items-center justify-center gap-2 p-2 text-xs font-sans text-gray-300 bg-white/5 border border-white/10 hover:text-white hover:bg-white/10 rounded-md transition-all shadow-sm h-[34px]"
                     >
                        <Repeat className="w-4 h-4 text-gray-400" /> Gerar IA
                     </button>

                     <button 
                        disabled={selectedImages.length === 0} 
                        onClick={handleCreatePostAction}
                        className="flex items-center justify-center gap-2 p-2 text-xs font-sans text-gray-300 bg-white/5 border border-white/10 hover:text-white hover:bg-white/10 rounded-md transition-all shadow-sm h-[34px]"
                     >
                        <Plus className="w-4 h-4 text-gray-400" />Publicação
                     </button>

                     <button 
                        disabled={selectedImages.length === 0 || canvaLoadingId !== null} 
                        onClick={handleOpenInCanvaAction}
                        className="flex items-center justify-center gap-2 p-2 text-xs font-sans text-gray-300 bg-white/5 border border-white/10 hover:text-white hover:bg-white/10 rounded-md transition-all shadow-sm h-[34px]"
                     >
                        {canvaLoadingId !== null ? '...' : 'Abrir Canva'} <ArrowUpRight className="w-4 h-4 text-gray-400" />
                     </button>
                </div>

                <div className="flex items-center justify-between mb-3">
                   <h3 className="text-[11px] font-title font-medium text-white uppercase tracking-widest">
                     CONTEÚDOS GERADOS
                   </h3>
                   <button 
                      disabled={selectedImages.length === 0}
                      onClick={handleDownloadSelected}
                      className="flex items-center justify-center p-1.5 text-xs font-sans text-white bg-brand-red border border-white/10 hover:text-white hover:bg-white/10 rounded-md transition-all shadow-sm h-[28px] w-[28px]"
                      title="Baixar Selecionados"
                   >
                      <Download className="w-3.5 h-3.5 text-white" />
                   </button>
                </div>

                <div className="grid grid-cols-3 gap-3 px-2">
                   {imagesArray.map((url, idx) => {
                      const isSelected = selectedImages.includes(idx);
                      const isPreview = previewIndex === idx;

                      return (
                         <div 
                           key={idx}
                           onClick={() => setPreviewIndex(idx)}
                           className={`relative aspect-square rounded-lg overflow-hidden border transition-all cursor-pointer group ${
                             isPreview ? 'border-brand-red shadow-[0_0_15px_rgba(255,107,0,0.15)] scale-[1.02] z-10' : 'border-white/5 hover:border-white/20'
                           }`}
                         >
                           <Image src={url} alt={`Thumb ${idx}`} fill className="object-cover" unoptimized />
                           
                           {/* Overlay */}
                           <div className={`absolute inset-0 transition-colors ${isSelected ? 'bg-brand-red/10' : 'bg-black/20 group-hover:bg-transparent'}`}></div>
                           
                           {/* Checkbox */}
                           <button
                             onClick={(e) => { e.stopPropagation(); toggleSelection(idx); }}
                             className={`absolute top-2 right-2 w-4 h-4 rounded-sm border flex items-center justify-center transition-all shadow-sm ${
                               isSelected 
                               ? 'bg-brand-red border-brand-red text-white' 
                               : 'bg-black/50 border-white/30 text-transparent hover:border-white/60'
                             }`}
                           >
                             <Check className="w-3 h-3" />
                           </button>
                         </div>
                      )
                   })}
                </div>

                {/* Conteúdo / Legenda original */}
                <div className="mt-6 pt-5 border-t border-white/5">
                   <div className="flex items-center justify-between mb-3">
                     <h3 className="text-[11px] font-title font-medium text-white uppercase tracking-widest">
                       LEGENDA SUGERIDA
                     </h3>
                     <button 
                        disabled={imagesArray.length === 0} 
                        onClick={handleCreateCarouselAction}
                        className="px-3 py-1.5 bg-brand-red text-white font-title uppercase tracking-widest text-[10px] rounded shadow-[0_0_10px_rgba(255,51,51,0.2)] hover:shadow-[0_0_15px_rgba(255,51,51,0.4)] transition-all flex items-center gap-1.5 hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
                     >
                        <Plus className="w-3.5 h-3.5" /> Post Carrossel
                     </button>
                   </div>
                   {image.legenda ? (
                     <div className="bg-white/5 border border-white/5 p-3 rounded-lg">
                       <p className="text-[11px] text-gray-400 font-sans leading-relaxed whitespace-pre-wrap">
                         {image.legenda}
                       </p>
                     </div>
                   ) : (
                     <div className="bg-white/5 border border-white/5 p-3 rounded-lg flex items-center justify-center text-center">
                       <p className="text-[11px] text-gray-500 font-sans">Nenhuma legenda disponível para este criativo.</p>
                     </div>
                   )}

                   {image.cta && (
                     <div className="mt-4">
                       <h3 className="text-[11px] font-title font-medium text-white uppercase tracking-widest mb-2">
                         CALL TO ACTION (CTA)
                       </h3>
                       <div className="bg-white/5 border border-white/5 p-3 rounded-lg">
                         <p className="text-[11px] text-brand-red font-sans leading-relaxed whitespace-pre-wrap">
                           {image.cta}
                         </p>
                       </div>
                     </div>
                   )}
                </div>
             </div>

          </div>

        </div>
      </div>

      {notification && (
        <NotificationModal
          isOpen={notification.isOpen}
          onClose={() => setNotification(null)}
          title={notification.title}
          message={notification.message}
          type={notification.type}
        />
      )}

      {isCreatePostOpen && (
        <CreatePostCraft
          isOpen={isCreatePostOpen}
          onClose={() => setIsCreatePostOpen(false)}
          partnerId={partnerId || ''}
          generatedPost={{ head: '', tema: '', legend: image?.legenda || '' }}
          tema={{ descricao: image?.prompt || '', legend_post: image?.legenda || '' }}
          postImages={selectedPostImages}
          setPostImages={setSelectedPostImages}
        />
      )}

      <CanvaLoginModal 
        isOpen={isCanvaLoginOpen}
        onClose={() => setIsCanvaLoginOpen(false)}
        onLogin={(email, senha) => {
          setIsCanvaLoginOpen(false);
          window.location.href = `/api/canva/auth?email=${encodeURIComponent(email)}`;
        }}
      />

      {/* Dark Modals for Regnerate & Extract Style */}
      {isStyleModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-[#111] border border-white/10 rounded-xl shadow-2xl w-full max-w-md overflow-hidden relative text-white">
            <div className="p-4 border-b border-white/5 flex justify-between items-center bg-black/50">
              <h3 className="text-xs font-title font-medium uppercase tracking-widest flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-brand-red" />
                Extrair Style-Spec
              </h3>
              <button onClick={() => setIsStyleModalOpen(false)} className="text-gray-500 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-[10px] font-title font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Nome do Estilo Visual</label>
                <input 
                  type="text" 
                  className="w-full bg-black/50 border border-white/10 rounded-md focus:border-brand-red focus:ring-1 focus:ring-brand-red text-xs text-white p-2.5 outline-none"
                  placeholder="Ex: Minimalista Neon"
                  value={styleNameInput}
                  onChange={e => setStyleNameInput(e.target.value)}
                />
              </div>
              <p className="text-[10px] font-sans text-gray-500 leading-relaxed">
                O Agente de IA irá analisar os prompts deste grupo e extrair os padrões visuais para criar um <b>Style-Design</b> reutilizável na sua galeria.
              </p>
              <button 
                onClick={handleExtractStyle}
                disabled={isExtractingStyle}
                className="w-full py-2.5 bg-brand-red text-white rounded-md font-bold text-xs hover:brightness-110 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isExtractingStyle ? 'Extraindo... (Agente Ativo)' : 'Extrair e Salvar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {regenerateModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-[#111] border border-white/10 rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col text-white">
            <div className="p-4 border-b border-white/5 flex justify-between items-center bg-black/50">
              <h3 className="text-xs font-title font-medium uppercase tracking-widest flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-brand-red" />
                Ajustar Imagem via IA
              </h3>
              <button 
                onClick={() => { setRegenerateModalOpen(false); setGeneratedGroupId(null); }} 
                className="text-gray-500 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            {generatedGroupId ? (
              <div className="p-6 flex flex-col items-center justify-center space-y-3 animate-scale-in">
                <div className="w-12 h-12 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mb-1">
                  <Check className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-title font-bold uppercase tracking-wider text-white">Criativos Gerados!</h4>
                <p className="text-[11px] text-gray-400 text-center font-sans">
                  Seus novos criativos foram gerados com sucesso e salvos no histórico.
                </p>
                
                <button 
                  onClick={() => {
                    setRegenerateModalOpen(false);
                    setGeneratedGroupId(null);
                    onClose();
                    window.location.reload();
                  }}
                  className="mt-4 w-full py-2.5 bg-white text-black rounded-md font-bold text-xs hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                >
                  Ver Novos Criativos <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-[10px] font-title font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Instruções de Ajuste</label>
                  <textarea 
                    className="w-full bg-black/50 border border-white/10 rounded-md focus:border-brand-red outline-none text-xs text-white p-2.5 min-h-[80px] custom-scrollbar resize-none"
                    placeholder="Ex: Mudar o fundo para azul, remover o texto, adicionar um logotipo..."
                    value={regenerateInstructions}
                    onChange={e => setRegenerateInstructions(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-title font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Select Style (Opcional)</label>
                  <select 
                    className="w-full bg-black/50 border border-white/10 rounded-md focus:border-brand-red outline-none text-xs text-white p-2.5"
                    value={regenerateStyle}
                    onChange={e => setRegenerateStyle(e.target.value)}
                  >
                    <option value="">-- Manter Estilo Original --</option>
                    {savedStyles.map(s => (
                      <option key={s.id || s.name} value={s.styleSpec}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-title font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Quantidade de Slides</label>
                  <select 
                    className="w-full bg-black/50 border border-white/10 rounded-md focus:border-brand-red outline-none text-xs text-white p-2.5"
                    value={regenerateSlideCount}
                    onChange={e => setRegenerateSlideCount(Number(e.target.value))}
                  >
                    <option value={1}>1 slide</option>
                    <option value={3}>3 slides</option>
                    <option value={5}>5 slides</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button 
                    onClick={() => handleRegenerate(false)}
                    disabled={isRegenerating}
                    className="w-full py-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/10 rounded-md font-bold text-[11px] uppercase tracking-wide transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isRegenerating ? 'Aguarde...' : 'Gerar Imagem'}
                  </button>
                  <button 
                    onClick={() => handleRegenerate(true)}
                    disabled={isRegenerating}
                    className="w-full py-2.5 bg-brand-red hover:brightness-110 text-white rounded-md font-bold text-[11px] uppercase tracking-wide transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isRegenerating ? 'Aguarde...' : 'Gerar Carrossel'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
