'use client';

import React, { useState } from 'react';
import { CalendarPost } from '@/types';
import { MoreVertical, X, Copy, Check, Star, Lock, FileDown, Image as ImageIcon, CalendarCheck2, ImagePlus, Plus } from 'lucide-react';
import { studioService } from '@/services/studioService';
import { NotificationModal, NotificationType } from '@/components/StyleTheme-UI/Layout-UI/NotificationModal';
import { CreatePostCraft } from '@/components/StyleTheme-UI/Studio-UI/CreatePostCraft';

interface CalendarPreviewProps {
  posts: CalendarPost[];
  partnerId?: string;
  projectId?: string;
}

const CalendarPreview: React.FC<CalendarPreviewProps> = ({ posts, partnerId, projectId }) => {
  const [selectedPost, setSelectedPost] = useState<CalendarPost | null>(null);
  const [copiedLegenda, setCopiedLegenda] = useState(false);
  const [copiedCta, setCopiedCta] = useState(false);
  const [notification, setNotification] = useState<{isOpen: boolean, title: string, message: string, type: NotificationType}>({
    isOpen: false,
    title: '',
    message: '',
    type: 'success'
  });
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [postForCreation, setPostForCreation] = useState<CalendarPost | null>(null);

  const showNotification = (title: string, message: string, type: NotificationType = 'success') => {
    setNotification({ isOpen: true, title, message, type });
  };

  const handleCopy = (text: string | undefined, type: 'legenda' | 'cta') => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    if (type === 'legenda') {
      setCopiedLegenda(true);
      setTimeout(() => setCopiedLegenda(false), 2000);
    } else {
      setCopiedCta(true);
      setTimeout(() => setCopiedCta(false), 2000);
    }
  };

  const handleGenerateImageClick = (post: CalendarPost, index: number) => {
    const params = new URLSearchParams();
    params.set('context', post.postContent?.estrutura || '');
    params.set('legenda', post.postContent?.legenda || '');
    params.set('postId', post.day || `post-${index + 1}`);
    if (partnerId) params.set('partnerId', partnerId);
    if (projectId) params.set('projectId', projectId);
    
    // Auto-detect carousel quantity
    const isCarousel3 = (post.postContent?.formato?.toLowerCase() || '').includes('3');
    const isCarousel5 = (post.postContent?.formato?.toLowerCase() || '').includes('5');
    let quantity = 1;
    if ((post.postContent?.formato?.toLowerCase() || '').includes('carrossel') || (post.postContent?.formato?.toLowerCase() || '').includes('carousel')) {
      quantity = isCarousel5 ? 5 : 3;
    }
    params.set('quantity', quantity.toString());
    
    window.location.href = `/dashboard/creative?${params.toString()}`;
  };

  const handleSendToPreviews = async (e: React.MouseEvent, post: CalendarPost) => {
    e.stopPropagation();
    if (!partnerId) {
      showNotification('Atenção', 'Este projeto não está vinculado a um cliente (partner). Não é possível enviar para Previews.', 'warning');
      return;
    }
    try {
      await studioService.createPreview(partnerId, {
        projectId: projectId || null,
        title: post.postTitle,
        content: post.postContent?.estrutura || post.postContent?.legenda || '',
        day: post.day || '',
        postContent: post.postContent || null,
        hashtags: post.hashtags || [],
        cta: post.cta || (post.postContent as any)?.cta || '',
        status: 'pending'
      });
      showNotification('Sucesso', 'Enviado para aprovação do cliente com sucesso!', 'success');
    } catch (err) {
      console.error(err);
      showNotification('Erro', 'Erro ao enviar para previews.', 'error');
    }
  };

  const handleSendToFavorites = async (e: React.MouseEvent, post: CalendarPost) => {
    e.stopPropagation();
    if (!partnerId) {
      showNotification('Atenção', 'Este projeto não está vinculado a um cliente (partner). Não é possível salvar nos Favoritos.', 'warning');
      return;
    }
    try {
      await studioService.createFavorite(partnerId, {
        projectId: projectId || null,
        title: post.postTitle,
        content: post.postContent?.estrutura || post.postContent?.legenda || '',
        day: post.day || '',
        postContent: post.postContent || null,
        hashtags: post.hashtags || [],
        cta: post.cta || (post.postContent as any)?.cta || '',
      });
      showNotification('Sucesso', 'Salvo nos favoritos com sucesso!', 'success');
    } catch (err) {
      console.error(err);
      showNotification('Erro', 'Erro ao salvar nos favoritos.', 'error');
    }
  };

  if (!posts || posts.length === 0) {
    return (
      <div className="text-center py-10 text-gray-400">
        Nenhum post gerado ainda.
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 md:gap-8">
        {posts.map((post, index) => (
          <div key={index} className="group card-premium p-4 md:p-4 relative overflow-hidden transition-all flex flex-col h-full hover:shadow-[0_0_20px_rgba(255,30,0,0.1)] hover:border-brand-red/30">
             {/* Elemento Decorativo: Blob Gradient no Canto Superior Direito */}
             <div className="absolute top-0 right-0 w-32 h-32 bg-brand-red/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover:bg-brand-red/20 transition-colors duration-500"></div>

             <div className="relative z-10 flex-1">
                {/* Header do Card (Ícone Quadradinho Moderno e Texto) */}
                <div className="flex items-start gap-4 mb-4">
                   <div className="shrink-0 w-12 h-12 rounded-xl bg-[#151515] flex items-center justify-center border border-white/5 shadow-inner group-hover:bg-brand-red/10 group-hover:border-brand-red/20 transition-all duration-500">
                     <CalendarCheck2 className="w-5 h-5 text-gray-400 transition-colors" />
                   </div>
                   <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] md:text-xs font-sans text-gray-500 font-semibold uppercase tracking-wide">
                          {post.postContent?.formato || 'Post'}
                        </span>
                        {(post.isFrozen || post.status === 'frozen') && (
                          <span className="text-blue-500" title="Conteúdo Congelado">
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                          </span>
                        )}
                      </div>
                      <h3 className="text-white text-sm md:text-base font-title font-medium transition-colors leading-tight mt-1">
                        {post.postTitle}
                      </h3>
                   </div>
                </div>

                <div className="flex flex-col gap-2 mb-4">
                  <p className="text-xs md:text-sm text-gray-400 font-sans line-clamp-3">
                    {(post.postContent?.legenda || post.postContent?.estrutura)?.replace(/\\n/g, '\n')}
                  </p>
                  {/* Hashtags */}
                  {post.hashtags && post.hashtags.length > 0 && (
                    <div className="flex flex-col gap-1 mt-2">
                      {post.hashtags.slice(0, 5).map((tag, idx) => {
                        const displayTag = tag.startsWith('#') ? tag : `#${tag}`;
                        return (
                          <span key={idx} className="text-xs text-gray-400 font-title">
                            {displayTag}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
             </div>

             {/* Footer de Ações (Linha divisória sutil + Botões que interagem em hover) */}
             <div className="mt-auto pt-5 border-t border-white/10 relative z-10 flex flex-col gap-2">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button 
                      className="flex items-center gap-1.5 text-[10px] md:text-xs font-sans text-white bg-brand-red/50 border border-brand-red/50 px-3 py-1.5 rounded-md shadow-sm transition-all"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleGenerateImageClick(post, index);
                      }}
                    >
                      <ImagePlus className="w-4 h-4" />
                      IMAGEM
                    </button>
                    <button 
                      className="flex items-center gap-1 text-[10px] md:text-xs font-sans text-white bg-white/10 border border-white/10 px-3 py-1.5 rounded-md shadow-sm transition-all"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPostForCreation(post);
                        setIsCreatePostOpen(true);
                      }}
                    >
                      <Plus className="w-4 h-4" />
                      POST
                    </button>
                  </div>
                  
                  <button 
                    onClick={() => setSelectedPost(post)}
                    className="text-[9px] font-sans font-semibold text-gray-400 hover:text-white px-3 py-1.5 shadow-sm transition-all flex items-center gap-1"
                  >
                    <span className="uppercase tracking-wider">ver mais</span>
                  </button>
                </div>
             </div>
          </div>
        ))}
      </div>

      {/* Post Details Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="absolute inset-0" onClick={() => setSelectedPost(null)}></div>
          
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl md:rounded-3xl shadow-[0_0_40px_rgba(0,0,0,0.5)] w-full max-w-2xl max-h-[90vh] overflow-hidden relative animate-scale-in flex flex-col">
            
            {/* Modal Header */}
            <div className="p-4 md:p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] md:text-xs font-medium text-gray-400 uppercase tracking-wide">
                    {selectedPost.postContent?.formato}
                  </span>
                  {(selectedPost.isFrozen || selectedPost.status === 'frozen') && (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-400 text-xs font-bold border border-blue-500/20">
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                      Congelado
                    </span>
                  )}
                </div>
                <h2 className="text-lg md:text-xl font-title font-medium text-white leading-tight">
                  {selectedPost.postTitle}
                </h2>
              </div>
              <button 
                onClick={() => setSelectedPost(null)}
                className="p-2 bg-white/5 hover:bg-white/10 rounded-md text-gray-400 hover:text-white transition-colors border border-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto custom-scrollbar space-y-6">
              
              {/* Estrutura / Conteúdo */}
              <div>
                <h3 className="text-[10px] md:text-xs font-title text-white uppercase tracking-wide mb-2 flex items-center gap-2">
                  <span className="w-1 h-4 bg-brand-red rounded-full"></span>
                  Estrutura POST
                </h3>
                <div className="bg-[#1a1a1a] p-4 rounded-md border border-white/5 text-gray-300 whitespace-pre-wrap text-sm leading-relaxed font-sans">
                  {selectedPost.postContent?.estrutura?.replace(/\\n/g, '\n')}
                </div>
              </div>

              {/* Legenda */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-[10px] md:text-xs font-title text-white uppercase tracking-wide flex items-center gap-2">
                    <span className="w-1 h-4 bg-pink-500 rounded-full"></span>
                    Legenda Sugerida
                  </h3>
                  <button 
                    onClick={() => handleCopy(selectedPost.postContent?.legenda, 'legenda')}
                    className="flex items-center gap-1 text-xs font-sans text-gray-400 hover:brightness-110 transition-colors"
                  >
                    {copiedLegenda ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copiedLegenda ? 'Copiado!' : 'Copiar Legenda'}
                  </button>
                </div>
                <div className="bg-[#1a1a1a] p-4 rounded-md border border-white/5 text-gray-300 whitespace-pre-wrap text-sm leading-relaxed font-sans">
                  {selectedPost.postContent?.legenda?.replace(/\\n/g, '\n')}
                </div>
              </div>

              {/* Hashtags & CTA */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-[10px] md:text-xs font-title text-white uppercase tracking-wide mb-3 flex items-center gap-2">
                    <span className="w-1 h-4 bg-brand-red rounded-full"></span>
                    Hashtags
                  </h3>
                  <ul className="flex flex-col gap-1.5 pl-3 border-l-2 border-white/10">
                    {selectedPost.hashtags?.map((tag, i) => {
                      const displayTag = tag.startsWith('#') ? tag : `#${tag}`;
                      return (
                        <li key={i} className="text-sm font-sans font-medium text-gray-400">
                          {displayTag}
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="text-[10px] md:text-xs font-title text-white uppercase tracking-wide flex items-center gap-2">
                      <span className="w-1 h-4 bg-purple-500 rounded-full"></span>
                      Call to Action (CTA)
                    </h3>
                    {(selectedPost.cta || (selectedPost.postContent as any)?.cta) && (
                      <button 
                        onClick={() => handleCopy(selectedPost.cta || (selectedPost.postContent as any)?.cta, 'cta')}
                        className="flex items-center gap-1 text-xs font-sans text-gray-400 hover:brightness-110 transition-colors"
                      >
                        {copiedCta ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedCta ? 'Copiado!' : 'Copiar CTA'}
                      </button>
                    )}
                  </div>
                  <div className="bg-[#1a1a1a] p-4 rounded-md border border-white/5 text-gray-300 text-sm leading-relaxed italic font-sans">
                    {selectedPost.cta || (selectedPost.postContent as any)?.cta ? `"${selectedPost.cta || (selectedPost.postContent as any)?.cta}"` : 'Sem CTA'}
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-white/10 bg-[#0a0a0a] flex justify-end gap-3 flex-wrap rounded-b-2xl md:rounded-b-3xl">
              <button 
                className="px-4 py-2 bg-white/5 border border-white/10 rounded-md text-sm font-sans font-medium text-gray-400 hover:text-white hover:bg-white/10 transition-colors mr-auto"
                onClick={() => setSelectedPost(null)}
              >
                Fechar
              </button>

              <button
                title="Criar Post"
                className="px-4 py-2 bg-white/10 border border-white/10 text-white hover:bg-white/20 rounded-md text-sm font-sans transition-all flex items-center gap-2 shadow-sm"
                onClick={(e) => {
                  e.stopPropagation();
                  setPostForCreation(selectedPost);
                  setIsCreatePostOpen(true);
                }}
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">POST</span>
              </button>

              <button 
                className="px-4 py-2 bg-brand-red/50 hover:bg-brand-red/70 border border-brand-red/50 text-white rounded-md text-sm font-sans font-normal transition-colors flex items-center gap-2 shadow-sm"
                onClick={() => handleGenerateImageClick(selectedPost, posts.indexOf(selectedPost))}
              >
                <ImageIcon className="w-4 h-4" />
                Gerar Imagem
              </button>
            </div>

          </div>
        </div>
      )}

      <NotificationModal 
        isOpen={notification.isOpen}
        onClose={() => setNotification(prev => ({ ...prev, isOpen: false }))}
        title={notification.title}
        message={notification.message}
        type={notification.type}
      />

      {isCreatePostOpen && postForCreation && (
        <CreatePostCraft
          isOpen={isCreatePostOpen}
          onClose={() => {
            setIsCreatePostOpen(false);
            setPostForCreation(null);
          }}
          partnerId={partnerId}
          generatedPost={{
            head: postForCreation.postTitle,
            tema: postForCreation.postTitle,
            legend: postForCreation.postContent?.legenda || postForCreation.postContent?.estrutura || ''
          }}
        />
      )}
    </>
  );
};

export default CalendarPreview;
