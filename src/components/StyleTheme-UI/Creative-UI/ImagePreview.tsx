import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Download, Maximize2, ThumbsUp, ThumbsDown, ChevronLeft, ChevronRight } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { useAuth } from '@/providers/auth-provider';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { getApp } from 'firebase/app';
import { useRouter } from 'next/navigation';

interface ImagePreviewProps {
  imageUrl?: string | string[];
  isGenerating: boolean;
  clientName?: string;
  partnerId?: string;
  groupId?: number;
  onCreatePost?: () => void;
}

export function ImagePreview({ imageUrl, isGenerating, clientName = "Uso Pessoal", partnerId, groupId, onCreatePost }: ImagePreviewProps) {
  const images = Array.isArray(imageUrl) ? imageUrl : (imageUrl ? [imageUrl] : []);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isCanvaLoading, setIsCanvaLoading] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  // Reseta o índice se a imagem mudar (nova geração)
  useEffect(() => {
    setCurrentIndex(0);
  }, [imageUrl]);

  if (images.length === 0 && !isGenerating) {
    return (
      <div className="h-full bg-gray-50 rounded-2xl md:rounded-3xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400 p-4 md:p-8">
        <div className="w-12 h-12 md:w-16 md:h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Maximize2 className="w-6 h-6 md:w-8 md:h-8 text-gray-300" />
        </div>
        <p className="text-center font-bold text-gray-900 text-sm md:text-base">Sua criação aparecerá aqui</p>
        <p className="text-[10px] md:text-sm text-center mt-2 max-w-xs text-gray-400 leading-relaxed">
          Preencha os parâmetros ao lado e clique em gerar para ver a mágica acontecer.
        </p>
      </div>
    );
  }

  const getFormattedFileName = (type: string) => {
    const today = new Date();
    const dateStr = `${today.getDate().toString().padStart(2, '0')}-${(today.getMonth()+1).toString().padStart(2, '0')}-${today.getFullYear()}`;
    const cleanClientName = clientName.replace(/[^a-zA-Z0-9]/g, '');
    return `${cleanClientName} - ${type} - ${dateStr}`;
  };

  const downloadImage = async (url: string, index: number, singleSlideOverride: boolean = false) => {
    try {
      const type = singleSlideOverride ? `slide-${index + 1}` : 'post-unico';
      const fileName = `${getFormattedFileName(type)}.png`;
      const link = document.createElement('a');
      link.href = `/api/proxy-image?url=${encodeURIComponent(url)}`;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Erro ao Baixar Slide:', error);
      window.open(url, '_blank');
    }
  };

  const downloadAllAsZip = async () => {
    try {
      const zip = new JSZip();
      const folderName = getFormattedFileName('carrossel');
      const folder = zip.folder(folderName);
      
      const fetchPromises = images.map(async (url, index) => {
        const response = await fetch(`/api/proxy-image?url=${encodeURIComponent(url)}`);
        const blob = await response.blob();
        folder?.file(`slide-${index + 1}.png`, blob);
      });
      
      await Promise.all(fetchPromises);
      
      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, `${folderName}.zip`);
    } catch (error) {
      console.error('Erro ao gerar ZIP:', error);
      alert("Houve um erro ao compactar as imagens. Tente novamente ou baixe uma a uma.");
    }
  };

  const handleOpenInCanva = async () => {
    if (!user) {
      alert("Você precisa estar logado para usar o Canva.");
      return;
    }
    const currentUrl = images[currentIndex];
    if (!currentUrl) return;

    try {
      setIsCanvaLoading(true);
      const app = getApp();
      const functions = getFunctions(app, 'southamerica-east1');
      
      const uploadFn = httpsCallable(functions, 'uploadAssetToCanva');
      const createDesignFn = httpsCallable(functions, 'createCanvaDesignFromAsset');

      // 1. Upload to Canva Asset
      const uploadRes = await uploadFn({ imageUrl: currentUrl });
      const uploadData = uploadRes.data as any;
      if (!uploadData.success) {
        throw new Error(uploadData.error || "Erro no upload pro Canva");
      }
      
      // 2. Create Design
      // Default to 1080x1080 (Insta Square) for standard generated images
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
        // Redireciona para o login do Canva
        window.location.href = `/api/canva/auth?email=canvav4carvalho@gmail.com`;
      } else {
        alert("Erro ao conectar com o Canva. Tente novamente.");
      }
    } finally {
      setIsCanvaLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col gap-3 md:gap-4">
      <div className="flex-1 card-dark-glass border border-white/10 rounded-2xl md:rounded-3xl overflow-hidden relative group flex items-center justify-center min-h-0">
        {isGenerating ? (
          <div className="text-center text-white p-6">
            <div className="w-10 h-10 md:w-12 md:h-12 border-4 border-white/10 border-t-brand-red rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm md:text-base font-bold animate-pulse tracking-wide uppercase">Gerando imagem...</p>
          </div>
        ) : (
          <div className="w-full h-full relative">
            {images.length > 0 && (
              <div className="w-full h-full relative">
                <Image 
                  src={images[currentIndex]} 
                  alt={`Generated Preview ${currentIndex + 1}`} 
                  fill
                  className="object-contain shadow-2xl"
                  unoptimized
                />
              </div>
            )}
            
            {images.length > 1 && (
              <>
                <button 
                  onClick={() => setCurrentIndex(i => i > 0 ? i - 1 : images.length - 1)}
                  className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white p-2 md:p-3 rounded-full backdrop-blur-md transition-all z-10 shadow-lg"
                >
                  <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
                </button>
                <button 
                  onClick={() => setCurrentIndex(i => i < images.length - 1 ? i + 1 : 0)}
                  className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white p-2 md:p-3 rounded-full backdrop-blur-md transition-all z-10 shadow-lg"
                >
                  <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
                </button>
                
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10 bg-black/50 px-3 py-1.5 rounded-full backdrop-blur-md">
                   {images.map((_, idx) => (
                      <button 
                        key={idx} 
                        onClick={() => setCurrentIndex(idx)}
                        className={`transition-all rounded-full ${idx === currentIndex ? 'bg-brand-red w-4 h-2' : 'bg-white/70 hover:bg-white w-2 h-2'}`} 
                      />
                   ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

    </div>
  );
}
