'use client'
import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Download, Plus, Sparkles, Check, Maximize2, ChevronLeft, ChevronRight, MonitorCog, Settings, ArrowUpRight, Wand2, Copy, SlidersHorizontal } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { useAuth } from '@/providers/auth-provider';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { getApp } from 'firebase/app';
import { GeneratedImage } from '@/types';
import { CanvaLoginModal } from '@/components/StyleTheme-UI/Creative-UI/CanvaLoginModal';

interface StudioEditionProps {
  history: GeneratedImage[];
  currentImage?: string | string[];
  isGenerating: boolean;
  clientName: string;
  partnerId?: string;
  
  onSelectHistory: (image: GeneratedImage) => void;
  onArchive: (id: string) => void;
  onCreatePostMulti: (urls: string[], prompt: string, legenda: string) => void;
  onEdit: (image: GeneratedImage) => void;
  onExtractStyle: (image: GeneratedImage) => void;
}

export function StudioEdition({
  history,
  currentImage,
  isGenerating,
  clientName,
  partnerId,
  onSelectHistory,
  onArchive,
  onCreatePostMulti,
  onEdit,
  onExtractStyle
}: StudioEditionProps) {
  const { user } = useAuth();
  
  const previewImages = Array.isArray(currentImage) ? currentImage : (currentImage ? [currentImage] : []);
  const [currentPreviewIndex, setCurrentPreviewIndex] = useState(0);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  const [isCanvaLoading, setIsCanvaLoading] = useState(false);
  const [isCanvaLoginOpen, setIsCanvaLoginOpen] = useState(false);

  useEffect(() => {
    setCurrentPreviewIndex(0);
  }, [currentImage]);

  const toggleSelection = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? [] : [id]);
  };

  const getSelectedItems = () => {
    return history.filter(h => selectedIds.includes(h.id));
  };

  const getSelectedUrls = () => {
    const items = getSelectedItems();
    const urls: string[] = [];
    items.forEach(item => {
      if (Array.isArray(item.url)) {
        urls.push(...item.url);
      } else {
        urls.push(item.url);
      }
    });
    return urls;
  };

  const getFormattedFileName = (type: string) => {
    const today = new Date();
    const dateStr = `${today.getDate().toString().padStart(2, '0')}-${(today.getMonth()+1).toString().padStart(2, '0')}-${today.getFullYear()}`;
    const cleanClientName = clientName.replace(/[^a-zA-Z0-9]/g, '');
    return `${cleanClientName} - ${type} - ${dateStr}`;
  };

  const handleDownloadSelected = async () => {
    const urls = getSelectedUrls();
    if (urls.length === 0) return;

    if (urls.length === 1) {
      try {
        const response = await fetch(`/api/proxy-image?url=${encodeURIComponent(urls[0])}`);
        const blob = await response.blob();
        const blobUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = `${getFormattedFileName('criativo')}.png`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(blobUrl);
        document.body.removeChild(a);
      } catch (err) {
        console.error('Erro no download:', err);
        window.open(urls[0], '_blank');
      }
    } else {
      try {
        const zip = new JSZip();
        const folderName = getFormattedFileName('selecao');
        const folder = zip.folder(folderName);
        
        const fetchPromises = urls.map(async (url, index) => {
          const response = await fetch(`/api/proxy-image?url=${encodeURIComponent(url)}`);
          const blob = await response.blob();
          folder?.file(`imagem-${index + 1}.png`, blob);
        });
        
        await Promise.all(fetchPromises);
        const content = await zip.generateAsync({ type: 'blob' });
        saveAs(content, `${folderName}.zip`);
      } catch (error) {
        console.error('Erro ao gerar ZIP:', error);
        alert("Houve um erro ao compactar as imagens. Tente novamente.");
      }
    }
  };

  const handleCanva = async () => {
    if (!user) {
      alert("Você precisa estar logado para usar o Canva.");
      return;
    }
    const urls = getSelectedUrls();
    if (urls.length === 0) return;
    
    const targetUrl = urls[0];

    try {
      setIsCanvaLoading(true);
      const app = getApp();
      const functions = getFunctions(app, 'southamerica-east1');
      const uploadFn = httpsCallable(functions, 'uploadAssetToCanva');
      const createDesignFn = httpsCallable(functions, 'createCanvaDesignFromAsset');

      const uploadRes = await uploadFn({ imageUrl: targetUrl });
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
        setIsCanvaLoginOpen(true);
      } else {
        alert("Erro ao conectar com o Canva. Tente novamente.");
      }
    } finally {
      setIsCanvaLoading(false);
    }
  };

  const handlePost = () => {
    const urls = getSelectedUrls();
    if (urls.length === 0) return;
    const items = getSelectedItems();
    const promptRef = items.length > 0 ? items[0].prompt : '';
    const legRef = items.length > 0 ? (items[0].legenda || '') : '';
    onCreatePostMulti(urls, promptRef, legRef);
  };

  const handleEdit = () => {
    const items = getSelectedItems();
    if (items.length > 0) {
      onEdit(items[0]);
    }
  };

  const handleExtract = () => {
    const items = getSelectedItems();
    if (items.length > 0) {
      onExtractStyle(items[0]);
    }
  };

  return (
    <div className="flex h-full flex-col lg:flex-row card-dark-glass border border-white/10 rounded-2xl md:rounded-3xl overflow-hidden">
      {/* Esquerda: Preview Gigante */}
      <div className="flex-1 relative flex items-center justify-center min-h-[400px] bg-[#151515]">
        {isGenerating ? (
          <div className="text-center text-white p-6">
            <div className="w-10 h-10 md:w-12 md:h-12 border-4 border-white/10 border-t-brand-red rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm md:text-base font-bold animate-pulse tracking-wide uppercase">Gerando imagem...</p>
          </div>
        ) : previewImages.length > 0 ? (
          <div className="w-full h-full relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:24px_24px]"></div>
            <Image 
              src={previewImages[currentPreviewIndex]} 
              alt="Preview" 
              fill
              className="object-contain shadow-2xl p-4"
              unoptimized
            />
            {previewImages.length > 1 && (
              <>
                <button 
                  onClick={() => setCurrentPreviewIndex(i => i > 0 ? i - 1 : previewImages.length - 1)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white border border-brand-red transition-all z-20 backdrop-blur-md shadow-lg"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button 
                  onClick={() => setCurrentPreviewIndex(i => i < previewImages.length - 1 ? i + 1 : 0)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white border border-brand-red transition-all z-20 backdrop-blur-md shadow-lg"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
                
                <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/50 text-white text-[10px] font-title uppercase tracking-widest px-3 py-1 rounded-full border border-brand-red  font-bold z-20">
                  Slide {currentPreviewIndex + 1} de {previewImages.length}
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center bg-[#151515] text-gray-400 p-8">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
              <Maximize2 className="w-8 h-8 text-gray-500" />
            </div>
            <p className="text-center font-title text-white text-md">Preview Criativo</p>
            <p className="text-xs text-center font-title mt-2 max-w-xs text-gray-400 leading-relaxed">
              Crie ou selecione uma imagem para visualizá-la.
            </p>
          </div>
        )}
      </div>

      {/* Sem divisor explícito para visual integrado */}

      {/* Direita: Coluna Lateral */}
      <div className="w-full lg:w-[350px] xl:w-[400px] flex flex-col bg-black/50">
        
        {/* Toolbar de Ações (Estilo Referência) */}
        <div className="p-4 md:p-6 flex flex-col shrink-0 border-b border-white/5 card-black-glass">
          <div className="mb-4 pb-4 border-b border-white/5 flex items-start justify-between -mx-4 md:-mx-6 px-4 md:px-6">
            <h2 className="text-base md:text-lg font-title font-medium text-white flex items-center gap-3">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-md bg-black/50 flex items-center justify-center border border-white/10 shrink-0 shadow-inner">
                <SlidersHorizontal className="w-4 h-4 md:w-5 md:h-5 text-gray-400" />
              </div>
              Studio Edição
            </h2>
          </div>

          <div className="w-full flex flex-row items-center justify-between gap-3 shrink-0 relative z-20">
            {/* Left group: Settings, Baixar, Style */}
            <div className="flex items-center gap-2 shrink-0 overflow-x-auto custom-scrollbar pb-1 sm:pb-0">
               <button 
                  disabled={selectedIds.length === 0}
                  onClick={handleEdit}
                  className="flex shrink-0 items-center justify-center p-1.5 text-[10px] font-title font-medium border border-white/10 hover:text-white hover:bg-white/10 rounded-md transition-all shadow-sm h-[28px] w-[28px]"
                  title="Editar"
               >
                  <Settings className="w-3.5 h-3.5 text-white" />
               </button>

               <button 
                  disabled={selectedIds.length === 0}
                  onClick={handleDownloadSelected}
                  className="flex shrink-0 items-center justify-center p-1.5 text-[10px] font-title font-medium border border-white/10 hover:text-white hover:bg-white/10 rounded-md transition-all shadow-sm h-[28px] w-[28px]"
                  title="Baixar"
               >
                  <Download className="w-3.5 h-3.5 text-white" />
               </button>

               <button 
                  disabled={selectedIds.length === 0}
                  onClick={handleExtract}
                  className="flex shrink-0 items-center justify-center gap-1.5 px-2.5 h-[28px] text-[10px] font-title font-medium border border-white/10 hover:bg-white/10 rounded-md transition-all shadow-sm"
                  title="Extrair Style"
               >
                  <Copy className="w-3 h-3 text-white" />
               </button>
            </div>

            {/* Right group: + POST, CANVA */}
            <div className="flex items-center gap-1.5 shrink-0">
               <button 
                  disabled={selectedIds.length === 0} 
                  onClick={handlePost}
                  className="flex items-center justify-center gap-1.5 px-3 py-1.5 h-[28px] border border-white/10 shadow-inner rounded-md hover:bg-white/10 font-title font-medium rounded-sm text-[10px] transition-all"
               >
                  <Plus className="w-3 h-3" />POST
               </button>
               <button 
                  disabled={selectedIds.length === 0 || isCanvaLoading} 
                  onClick={handleCanva}
                  className="flex items-center justify-center gap-1.5 px-3 py-1.5 h-[28px] border border-white/10 shadow-inner hover:bg-white/10 font-title font-medium rounded-sm text-[10px] transition-all"
               >
                  {isCanvaLoading ? '...' : 'CANVA'} <ArrowUpRight className="w-3 h-3 text-white" />
               </button>
            </div>
          </div>
        </div>

        {/* Histórico / Grid */}
        <div className="flex-1 flex flex-col min-h-[300px]">
          <div className="px-6 pt-6 pb-6 flex-1 overflow-y-auto custom-scrollbar">
            {history.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-gray-500">
                <p className="text-xs">Seus criativos gerados aparecerão aqui.</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3 md:gap-4 px-2">
                {history.map((img) => {
                  const isSelected = selectedIds.includes(img.id);
                  const thumbUrl = Array.isArray(img.url) ? img.url[0] : img.url;
                  
                  return (
                    <div 
                      key={img.id}
                      onClick={() => {
                        toggleSelection(img.id);
                        onSelectHistory(img);
                      }}
                      className={`relative rounded-xl overflow-hidden border-2 transition-all cursor-pointer group flex flex-col ${
                        isSelected ? 'border-brand-red' : 'border-white/5 hover:border-white/20 bg-black/50'
                      }`}
                    >
                      {/* Image Container */}
                      <div className="relative aspect-square w-full shrink-0">
                        <Image src={thumbUrl} alt="History Thumb" fill className="object-cover" unoptimized />
                        <div className={`absolute inset-0 transition-colors ${isSelected ? 'bg-brand-red/10' : 'bg-black/20 group-hover:bg-transparent'}`}></div>
                        
                        {/* Checkbox Overlay */}
                        <button
                          onClick={(e) => { e.stopPropagation(); toggleSelection(img.id); }}
                          className={`absolute top-2 right-2 w-4 h-4 md:w-5 md:h-5 rounded-md border flex items-center justify-center transition-all shadow-sm z-10 ${
                            isSelected 
                            ? 'bg-brand-red border-brand-red text-white' 
                            : 'bg-black/50 border-white/30 text-transparent hover:border-white/60 hover:bg-black/70 hover:text-white/50'
                          }`}
                        >
                          <Check className="w-3 h-3 md:w-3.5 md:h-3.5" />
                        </button>

                        {img.isCarousel && (
                          <div className="absolute top-2 left-2 bg-black/70 text-white text-[8px] font-bold px-1.5 py-0.5 rounded shadow z-10">
                            1/{(img.url as string[]).length}
                          </div>
                        )}
                      </div>

                      {/* Aba inferior com Botão */}
                      <div className="p-1.5 md:p-2 bg-[#0A0A0A] border-t border-white/5 flex items-center justify-center z-20 shrink-0">
                         <button 
                            onClick={(e) => {
                               e.stopPropagation();
                               onSelectHistory(img);
                               onEdit(img);
                            }}
                            className="w-full flex items-center justify-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-[8px] font-title px-2 py-1 rounded transition-all text-center leading-none tracking-wider"
                         >
                          <Settings className="w-3 h-3" />
                          ABRIR
                         </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <CanvaLoginModal 
        isOpen={isCanvaLoginOpen}
        onClose={() => setIsCanvaLoginOpen(false)}
        onLogin={(email, senha) => {
          setIsCanvaLoginOpen(false);
          window.location.href = `/api/canva/auth?email=${encodeURIComponent(email)}`;
        }}
      />
    </div>
  );
}
