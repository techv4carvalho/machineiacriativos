import React from 'react';
import Image from 'next/image';
import { Archive, Clock, Settings, ExternalLink, Plus, Palette } from 'lucide-react';
import { GeneratedImage } from '@/types';
import { useState } from 'react';
import { useAuth } from '@/providers/auth-provider';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { getApp } from 'firebase/app';

interface ImageHistoryProps {
  images: GeneratedImage[];
  onArchive: (id: string) => void;
  onSelect: (image: GeneratedImage) => void;
  onCreatePost?: (image: GeneratedImage) => void;
  onEdit?: (image: GeneratedImage) => void;
  onExtractStyle?: (image: GeneratedImage) => void;
}

export function ImageHistory({ images, onArchive, onSelect, onCreatePost, onEdit, onExtractStyle }: ImageHistoryProps) {
  const { user } = useAuth();
  const [loadingCanvaId, setLoadingCanvaId] = useState<string | null>(null);

  const handleOpenInCanva = async (e: React.MouseEvent, img: GeneratedImage) => {
    e.stopPropagation();
    if (!user) {
      alert("Você precisa estar logado para usar o Canva.");
      return;
    }
    
    const imageUrl = Array.isArray(img.url) ? img.url[0] : img.url;
    
    try {
      setLoadingCanvaId(img.id);
      const app = getApp();
      const functions = getFunctions(app, 'southamerica-east1');
      
      const uploadFn = httpsCallable(functions, 'uploadAssetToCanva');
      const createDesignFn = httpsCallable(functions, 'createCanvaDesignFromAsset');

      const uploadRes = await uploadFn({ imageUrl });
      const uploadData = uploadRes.data as any;
      if (!uploadData.success) throw new Error(uploadData.error || "Erro no upload pro Canva");
      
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
        window.location.href = `/api/canva/auth?email=canvav4carvalho@gmail.com`;
      } else {
        alert("Erro ao conectar com o Canva. Tente novamente.");
      }
    } finally {
      setLoadingCanvaId(null);
    }
  };

  return (
    <div className="card-dark-glass border border-white/10 rounded-2xl md:rounded-3xl h-full flex flex-col overflow-hidden shadow-2xl relative">
      <div className="p-4 md:p-6 border-b border-white/10 bg-[#0a0a0a]/50 relative z-10">
        <h3 className="text-sm md:text-base font-bold text-white font-title tracking-wide flex items-center gap-2">
          <Clock className="w-4 h-4 text-brand-red-dark" />
          Histórico
        </h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-3 custom-scrollbar">
        {images.length === 0 ? (
          <div className="grid grid-cols-2 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-square rounded-xl border-2 border-dashed border-white/10 bg-white/5 flex items-center justify-center">
                 <div className="w-8 h-8 rounded-full bg-white/10 animate-pulse" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-2 md:gap-3">
            {images.map((img) => (
              <div 
                key={img.id} 
                className="group flex flex-col card-dark-glass rounded-xl overflow-hidden border border-white/10 cursor-pointer hover:border-brand-red-dark transition-all shadow-lg hover:shadow-[0_0_15px_rgba(97,18,8,0.3)]"
                onClick={() => onSelect(img)}
              >
                <div className="relative aspect-square w-full bg-[#0a0a0a]">
                  <Image 
                    src={Array.isArray(img.url) ? img.url[0] : img.url} 
                    alt={img.prompt} 
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  
                  {img.isCarousel && Array.isArray(img.url) && (
                    <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm text-white text-[9px] font-bold px-2 py-1 rounded-md">
                      Carrossel ({img.url.length})
                    </div>
                  )}
                  
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onArchive(img.id);
                      }}
                      className="p-2.5 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 text-white transition-colors border border-white/20"
                      title="Arquivar"
                    >
                      <Archive className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <div className="p-3 border-t border-white/5 flex flex-col gap-2 bg-[#0a0a0a]/50">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs font-bold text-gray-200 truncate">
                      {img.isCarousel ? 'Criativo Carrossel' : 'Post Único'}
                    </span>
                    <span className="text-[10px] text-gray-500">
                      {img.createdAt ? new Date(img.createdAt).toLocaleDateString('pt-BR') : ''}
                    </span>
                  </div>
                  {img.styleName && (
                    <div className="mt-0.5 mb-1 text-[9px]">
                      <span className="inline-block bg-brand-red-dark/10 text-brand-red-dark font-bold px-1.5 py-0.5 rounded border border-brand-red-dark/20 truncate max-w-full">
                        Tag: {img.styleName}
                      </span>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-1.5 w-full mt-1">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onEdit) onEdit(img);
                      }}
                      className="flex items-center justify-center gap-1.5 w-full py-1.5 bg-white/10 text-white rounded-lg text-[10px] font-bold hover:bg-white/20 transition-all shadow-sm"
                    >
                      <Settings className="w-3 h-3" />
                      Editar
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onCreatePost) onCreatePost(img);
                      }}
                      className="flex items-center justify-center gap-1.5 w-full py-1.5 bg-brand-red-dark text-white rounded-lg text-[10px] font-bold hover:brightness-110 transition-all shadow-[0_0_10px_rgba(97,18,8,0.5)]"
                    >
                      <Plus className="w-3 h-3" />
                      Criar Post
                    </button>
                  </div>
                  {onExtractStyle && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onExtractStyle(img);
                      }}
                      className="mt-1.5 flex items-center justify-center gap-1.5 w-full py-1.5 bg-blue-600 text-white rounded-lg text-[10px] font-bold hover:bg-blue-700 transition-all shadow-sm"
                    >
                      <Palette className="w-3 h-3" />
                      Extrair Style
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
