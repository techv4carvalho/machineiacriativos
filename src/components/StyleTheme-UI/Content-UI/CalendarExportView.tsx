'use client';

import React, { useState } from 'react';
import { CalendarPost } from '@/types';
import { MoreVertical, X, Copy, Check, Lock, FileDown, Image as ImageIcon, CalendarCheck2, Star, Heart } from 'lucide-react';
import { studioService } from '@/services/studioService';
import { NotificationModal, NotificationType } from '@/components/StyleTheme-UI/Layout-UI/NotificationModal';

interface CalendarExportViewProps {
  posts: CalendarPost[];
  partnerId?: string;
  projectId?: string;
}

const CalendarExportView: React.FC<CalendarExportViewProps> = ({ posts, partnerId, projectId }) => {
  const [selectedPost, setSelectedPost] = useState<CalendarPost | null>(null);
  const [copiedLegenda, setCopiedLegenda] = useState(false);
  const [copiedCta, setCopiedCta] = useState(false);
  const [notification, setNotification] = useState<{isOpen: boolean, title: string, message: string, type: NotificationType}>({
    isOpen: false,
    title: '',
    message: '',
    type: 'success'
  });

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
        Nenhum post para visualizar.
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
        {posts.map((post, index) => {
          const isFrozen = post.isFrozen || post.status === 'frozen' || post.status === 'edited';
          
          return (
            <div key={index} className={`group card-premium p-6 md:p-8 relative overflow-hidden transition-all flex flex-col h-full bg-white border rounded-2xl md:rounded-3xl shadow-sm hover:shadow-md ${isFrozen ? 'border-blue-200 ring-1 ring-blue-100' : 'border-gray-100 hover:border-gray-300'}`}>
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-red/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover:bg-brand-red/10 transition-colors duration-500"></div>

              <div className="relative z-10 flex-1">
                 <div className="flex items-start gap-4 mb-4">
                    <div className="shrink-0 w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center border border-gray-100 group-hover:bg-brand-red/5 group-hover:border-brand-red/20 transition-all duration-500">
                      <CalendarCheck2 className="w-5 h-5 text-gray-400 group-hover:text-brand-red transition-colors" />
                    </div>
                    <div className="flex-1 min-w-0">
                       <div className="flex items-center gap-2">
                         <span className="text-[10px] md:text-xs font-medium text-gray-400 uppercase tracking-wide">
                           {post.postContent?.formato || 'Post'}
                         </span>
                         {isFrozen && (
                           <span className="text-blue-500" title="Conteúdo Congelado/Importado">
                             <Lock className="w-3 h-3" />
                           </span>
                         )}
                       </div>
                       <h3 className="font-bold text-gray-900 text-sm md:text-base group-hover:text-brand-red transition-colors leading-tight mt-1">
                        {post.postTitle}
                      </h3>
                    </div>
                 </div>

                 <div className="flex flex-col gap-2 mb-6 mt-4">
                   <p className="text-xs md:text-sm text-gray-600 line-clamp-3">
                     {(post.postContent?.legenda || post.postContent?.estrutura)?.replace(/\\n/g, '\n')}
                   </p>
                   {/* Hashtags */}
                  {post.hashtags && post.hashtags.length > 0 && (
                    <div className="flex flex-col gap-0.5 mt-2">
                      {post.hashtags.slice(0, 3).map((tag, idx) => {
                        const displayTag = tag.startsWith('#') ? tag : `#${tag}`;
                        return (
                          <span key={idx} className="text-xs text-gray-400 font-medium">
                            {displayTag}
                          </span>
                        );
                      })}
                    </div>
                  )}
                 </div>
              </div>

              <div className="mt-auto pt-5 border-t border-gray-50 relative z-10 flex flex-col gap-2">
                 <div className="flex items-center justify-between w-full">
                   <div className="flex items-center gap-1.5 flex-wrap">
                      <button 
                      className="flex items-center gap-1.5 text-[10px] md:text-xs font-medium text-white bg-gray-900 hover:bg-gray-800 px-3 py-1.5 rounded-lg shadow-sm transition-all"
                      onClick={(e) => {
                        e.stopPropagation();
                        const params = new URLSearchParams();
                        params.set('context', post.postContent?.estrutura || '');
                        params.set('postId', post.day || `post-${index + 1}`);
                        if (partnerId) params.set('partnerId', partnerId);
                        if (projectId) params.set('projectId', projectId);
                        window.location.href = `/dashboard/creative?${params.toString()}`;
                      }}
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      Gerar Imagem
                    </button>
                    <button
                      title="Incluir em Previews"
                      className="p-1.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg border border-gray-200 hover:border-blue-100 transition-all bg-white shadow-sm shrink-0"
                      onClick={(e) => handleSendToPreviews(e, post)}
                    >
                      <CalendarCheck2 className="w-4 h-4" />
                    </button>
                    <button
                      title="Incluir em Favoritos"
                      className="p-1.5 text-gray-600 hover:text-red-500 hover:bg-red-50 rounded-lg border border-gray-200 hover:border-red-100 transition-all bg-white shadow-sm shrink-0"
                      onClick={(e) => handleSendToFavorites(e, post)}
                    >
                      <Heart className="w-4 h-4" />
                    </button>
                   </div>
                   
                    <button 
                      onClick={() => setSelectedPost(post)}
                      className="text-[10px] md:text-xs font-medium text-brand-red bg-transparent border border-brand-red hover:bg-brand-red/5 px-3 py-1.5 rounded-lg shadow-sm transition-all flex items-center gap-1"
                    >
                      <span className="uppercase tracking-wider">Detalhes</span>
                    </button>
                 </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Post Details Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="absolute inset-0" onClick={() => setSelectedPost(null)}></div>
          
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden relative animate-scale-in flex flex-col">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium text-gray-400 uppercase">
                    {selectedPost.postContent?.formato}
                  </span>
                  {(selectedPost.isFrozen || selectedPost.status === 'frozen') && (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-blue-100 text-blue-700 text-xs font-bold border border-blue-200">
                      <Lock className="w-3 h-3" />
                      Congelado
                    </span>
                  )}
                </div>
                <h2 className="text-lg font-bold text-gray-900 leading-tight">
                  {selectedPost.postTitle}
                </h2>
              </div>
              <button 
                onClick={() => setSelectedPost(null)}
                className="p-2 bg-white hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors border border-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto custom-scrollbar space-y-6">
              
              {/* Estrutura / Conteúdo */}
              <div>
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-2 flex items-center gap-2">
                  <span className="w-1 h-4 bg-brand-red rounded-full"></span>
                  Estrutura POST
                </h3>
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-gray-700 whitespace-pre-wrap text-sm leading-relaxed">
                  {selectedPost.postContent?.estrutura?.replace(/\\n/g, '\n')}
                </div>
              </div>

              {/* Legenda */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide flex items-center gap-2">
                    <span className="w-1 h-4 bg-pink-500 rounded-full"></span>
                    Legenda
                  </h3>
                  <button 
                    onClick={() => handleCopy(selectedPost.postContent?.legenda, 'legenda')}
                    className="flex items-center gap-1 text-xs font-medium text-brand-red hover:text-brand-red-dark transition-colors"
                  >
                    {copiedLegenda ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copiedLegenda ? 'Copiado!' : 'Copiar Legenda'}
                  </button>
                </div>
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-gray-700 whitespace-pre-wrap text-sm leading-relaxed">
                  {selectedPost.postContent?.legenda?.replace(/\\n/g, '\n')}
                </div>
              </div>

              {/* Hashtags & CTA */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-3 flex items-center gap-2">
                    <span className="w-1 h-4 bg-brand-red rounded-full"></span>
                    Hashtags
                  </h3>
                  <ul className="flex flex-col gap-1.5 pl-3 border-l-2 border-gray-50">
                    {selectedPost.hashtags?.map((tag, i) => {
                      const displayTag = tag.startsWith('#') ? tag : `#${tag}`;
                      return (
                        <li key={i} className="text-sm font-medium text-gray-700">
                          {displayTag}
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide flex items-center gap-2">
                      <span className="w-1 h-4 bg-purple-500 rounded-full"></span>
                      Call to Action (CTA)
                    </h3>
                    {(selectedPost.cta || (selectedPost.postContent as any)?.cta) && (
                      <button 
                        onClick={() => handleCopy(selectedPost.cta || (selectedPost.postContent as any)?.cta, 'cta')}
                        className="flex items-center gap-1 text-xs font-medium text-brand-red hover:text-brand-red-dark transition-colors"
                      >
                        {copiedCta ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedCta ? 'Copiado!' : 'Copiar CTA'}
                      </button>
                    )}
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-gray-700 text-sm leading-relaxed italic">
                    {selectedPost.cta || (selectedPost.postContent as any)?.cta ? `"${selectedPost.cta || (selectedPost.postContent as any)?.cta}"` : 'Sem CTA'}
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 flex-wrap">
              <button 
                className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors mr-auto"
                onClick={() => setSelectedPost(null)}
              >
                Fechar
              </button>

              <button
                title="Incluir em Previews"
                className="px-4 py-2 bg-white border border-gray-200 text-gray-700 hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 rounded-lg text-sm font-medium transition-all flex items-center gap-2"
                onClick={(e) => handleSendToPreviews(e, selectedPost)}
              >
                <CalendarCheck2 className="w-4 h-4" />
                <span className="hidden sm:inline">Preview</span>
              </button>

              <button
                title="Incluir em Favoritos"
                className="px-4 py-2 bg-white border border-gray-200 text-gray-700 hover:text-red-500 hover:bg-red-50 hover:border-red-200 rounded-lg text-sm font-medium transition-all flex items-center gap-2"
                onClick={(e) => handleSendToFavorites(e, selectedPost)}
              >
                <Heart className="w-4 h-4" />
                <span className="hidden sm:inline">Favorito</span>
              </button>

              <button 
                className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors flex items-center gap-2 shadow-sm shadow-brand-black/20"
                onClick={() => {
                  const params = new URLSearchParams();
                  params.set('context', selectedPost.postContent?.estrutura || '');
                  if (partnerId) params.set('partnerId', partnerId);
                  if (projectId) params.set('projectId', projectId);
                  
                  // Auto-detect carousel quantity
                  const isCarousel3 = (selectedPost.postContent?.formato?.toLowerCase() || '').includes('3');
                  const isCarousel5 = (selectedPost.postContent?.formato?.toLowerCase() || '').includes('5');
                  let quantity = 1;
                  if ((selectedPost.postContent?.formato?.toLowerCase() || '').includes('carrossel') || (selectedPost.postContent?.formato?.toLowerCase() || '').includes('carousel')) {
                    quantity = isCarousel5 ? 5 : 3;
                  }
                  params.set('quantity', quantity.toString());

                  window.location.href = `/dashboard/creative?${params.toString()}`;
                }}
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
    </>
  );
};

export default CalendarExportView;
