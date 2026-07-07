// src/components/editorial/InstagramPostCard.tsx

"use client";

/* eslint-disable @next/next/no-img-element */
import React, { useState } from 'react';
import { Heart, MessageCircle, Send, Bookmark, ChevronLeft, ChevronRight, Copy, Check, Trash2, Pencil } from 'lucide-react';
import { studioService } from '@/services/studioService';
import { NotificationModal, NotificationType } from '@/components/StyleTheme-UI/Layout-UI/NotificationModal';

interface InstagramPostCardProps {
  post: any;
  partnerId: string;
  editorialId: string;
  onDeleteSuccess?: () => void;
  partnerName?: string;
  totalSlots?: number;
  onOrderChange?: (newOrder: number) => void;
}

export function InstagramPostCard({ post, partnerId, editorialId, onDeleteSuccess, partnerName = 'studio_v4', totalSlots = 1, onOrderChange }: InstagramPostCardProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [copied, setCopied] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [notification, setNotification] = useState<{isOpen: boolean, type: NotificationType, title: string, message: string, onConfirm?: () => void, cancelText?: string} | null>(null);

  const statusOptions = ['draft', 'salvo', 'aprovado', 'programado', 'post!'];
  const postStatus = post.status || 'draft';

  const handleCopyLegend = async () => {
    try {
      if (post.legend_post) {
        await navigator.clipboard.writeText(post.legend_post);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      console.error('Erro ao copiar legenda:', err);
    }
  };

  const handleDelete = () => {
    setNotification({
      isOpen: true,
      type: 'warning',
      title: 'Atenção',
      message: 'Tem certeza que deseja apagar este post do editorial? Esta ação não pode ser desfeita.',
      cancelText: 'Cancelar',
      onConfirm: async () => {
        setNotification(null);
        setIsDeleting(true);
        try {
          await studioService.deleteEditorialPost(partnerId, editorialId, post.id);
          if (onDeleteSuccess) {
            onDeleteSuccess();
          }
        } catch (error) {
          console.error('Erro ao deletar post:', error);
          setNotification({
            isOpen: true,
            type: 'error',
            title: 'Erro',
            message: 'Não foi possível deletar o post.'
          });
        } finally {
          setIsDeleting(false);
        }
      }
    });
  };

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value;
    try {
      await studioService.updateEditorialPost(partnerId, editorialId, post.id, { status: newStatus });
      if (onDeleteSuccess) {
        onDeleteSuccess(); // reuse this to refresh data
      }
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
    }
  };

  // Montar array de imagens (pode ter base64 ou urls) sem duplicatas
  const images: string[] = [];
  if (post.imageBase64) {
    images.push(`data:${post.mimeType || 'image/png'};base64,${post.imageBase64}`);
  }
  if (post.imagesUrls && post.imagesUrls.length > 0) {
    post.imagesUrls.forEach((url: string) => {
      if (!images.includes(url)) {
        images.push(url);
      }
    });
  }

  const isCarousel = images.length > 1;

  const statusColors: Record<string, string> = {
    'draft': 'bg-gray-100 text-gray-600',
    'salvo': 'bg-blue-100 text-blue-700',
    'aprovado': 'bg-green-100 text-green-700',
    'programado': 'bg-purple-100 text-purple-700',
    'post!': 'bg-brand-red/10 text-brand-red',
  };

  return (
    <div className="group card-premium bg-white border border-gray-100 rounded-md shadow-sm hover:shadow-md hover:border-gray-300 transition-all flex flex-col h-full overflow-hidden relative">
      {/* Blob Glow Decorativo */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-brand-red/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover:bg-brand-red/10 transition-colors duration-500 z-0"></div>

      {/* Instagram Header */}
      <div className="flex items-center justify-between p-3 border-b border-gray-100 relative z-10 bg-white/80 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-brand-gradient flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-sm">
            {partnerName.charAt(0).toUpperCase()}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-bold text-gray-900 leading-none truncate group-hover:text-brand-red transition-colors">
              {partnerName.toLowerCase().replace(/\s+/g, '_')}
            </span>
            <div className="flex items-center gap-2 mt-1.5">
              <select 
                value={postStatus}
                onChange={handleStatusChange}
                className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase cursor-pointer outline-none transition-colors border-none appearance-none ${statusColors[postStatus] || statusColors['draft']}`}
              >
                {statusOptions.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select 
                value={post.qnt_post}
                onChange={(e) => onOrderChange && onOrderChange(Number(e.target.value))}
                className="text-[10px] text-gray-400 font-bold bg-transparent border-none appearance-none cursor-pointer outline-none hover:text-brand-red transition-colors px-1"
                title="Alterar Posição do Post"
              >
                {Array.from({ length: totalSlots }, (_, i) => i + 1).map(num => (
                  <option key={num} value={num}>Post {num < 10 ? `0${num}` : num}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          {/* Edit button removed */}
          <button 
            onClick={handleDelete}
            disabled={isDeleting}
            title="Apagar Post"
            className="p-1.5 text-gray-400 hover:text-brand-red transition-colors disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Imagem / Carrossel */}
      <div className="relative w-full aspect-square bg-gray-50 group/carousel flex-shrink-0 flex items-center justify-center overflow-hidden z-10">
        {images.length > 0 ? (
          <img 
            src={images[currentSlide]} 
            alt={`Slide ${currentSlide + 1}`} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover/carousel:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-brand-gradient opacity-95 flex flex-col items-center justify-center p-6 text-white text-center">
            <span className="text-[10px] font-black tracking-widest uppercase mb-2 opacity-80">STUDIO V4</span>
            <span className="text-sm font-bold tracking-wide line-clamp-3 px-4 leading-snug">
              {post.tema_post || 'Visual do Post'}
            </span>
          </div>
        )}
        
        {/* Tag de Formato do Post */}
        <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-white text-[9px] font-bold px-2 py-1 rounded-md uppercase tracking-wider shadow-sm">
          {isCarousel ? 'Carrossel' : 'Post Único'}
        </div>

        {isCarousel && (
          <>
            {currentSlide > 0 && (
              <button 
                onClick={() => setCurrentSlide(prev => prev - 1)}
                className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center shadow-sm hover:bg-white text-gray-800 transition-all opacity-0 group-hover/carousel:opacity-100"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
            {currentSlide < images.length - 1 && (
              <button 
                onClick={() => setCurrentSlide(prev => prev + 1)}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center shadow-sm hover:bg-white text-gray-800 transition-all opacity-0 group-hover/carousel:opacity-100"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
            <div className="absolute top-3 right-3 bg-black/60 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-sm">
              {currentSlide + 1}/{images.length}
            </div>
          </>
        )}
      </div>

      {/* Instagram Actions */}
      <div className="p-4 flex flex-col flex-1 min-h-0 bg-white relative z-10">
        <div className="flex items-center justify-between mb-3 flex-shrink-0">
          <div className="flex items-center gap-4">
            <Heart className="w-5 h-5 text-gray-800 hover:text-brand-red cursor-pointer transition-colors" />
            <MessageCircle className="w-5 h-5 text-gray-800 cursor-pointer hover:text-brand-red transition-colors" />
            <Send className="w-5 h-5 text-gray-800 cursor-pointer hover:text-brand-red transition-colors" />
          </div>
          <Bookmark className="w-5 h-5 text-gray-800 cursor-pointer hover:text-brand-red transition-colors" />
        </div>

        <div className="flex items-center gap-2 mb-3 flex-shrink-0">
          <button 
            onClick={handleCopyLegend}
            className="text-[10px] font-bold uppercase tracking-wider bg-gray-50 border border-gray-200 hover:bg-gray-100 text-gray-700 px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 shadow-sm"
          >
            {copied ? <Check className="w-3 h-3 text-green-600" /> : <Copy className="w-3 h-3 text-gray-400" />}
            {copied ? 'Copiado!' : 'Copiar Legenda'}
          </button>
        </div>

        {/* Legenda (Expandível) */}
        <div className="flex-1 min-h-0">
          <p className={`text-xs text-gray-800 whitespace-pre-wrap leading-relaxed ${!isExpanded ? 'line-clamp-3' : ''}`}>
            <span className="font-bold mr-1.5">{partnerName.toLowerCase().replace(/\s+/g, '_')}</span>
            {post.legend_post || post.descricao || "Legenda não gerada."}
          </p>
          {((post.legend_post || post.descricao || '').length > 100) && (
            <button 
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-[10px] font-bold text-gray-400 mt-1 hover:text-brand-red transition-colors"
            >
              {isExpanded ? 'ocultar' : 'ver mais'}
            </button>
          )}
        </div>
      </div>

      {notification && (
        <NotificationModal
          isOpen={notification.isOpen}
          onClose={() => setNotification(null)}
          title={notification.title}
          message={notification.message}
          type={notification.type}
          onConfirm={notification.onConfirm}
          cancelText={notification.cancelText}
        />
      )}
    </div>
  );
}
