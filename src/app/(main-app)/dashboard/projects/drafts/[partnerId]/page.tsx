'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/providers/auth-provider';
import { studioService } from '@/services/studioService';
import Link from 'next/link';
import { ArrowLeft, Clock, Star, FileText, Image as ImageIcon, X, Copy, Check as CheckIcon, Trash2 } from 'lucide-react';

export default function PartnerFavoritesPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const partnerId = params.partnerId as string;
  
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFavorite, setSelectedFavorite] = useState<any | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDeleteFavorite = async (favoriteId: string) => {
    if (!window.confirm('Tem certeza que deseja excluir este favorito?')) return;
    try {
      await studioService.deleteFavorite(partnerId, favoriteId);
      setFavorites(prev => prev.filter(f => f.id !== favoriteId));
    } catch (error) {
      console.error('Error deleting favorite:', error);
      alert('Erro ao excluir o favorito.');
    }
  };

  useEffect(() => {
    const fetchFavorites = async () => {
      if (user && partnerId) {
        try {
          const data = await studioService.getFavoritesByPartner(partnerId);
          setFavorites(data);
        } catch (error) {
          console.error('Error fetching favorites:', error);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchFavorites();
  }, [user, partnerId]);

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-6 animate-fade-in pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => router.push('/dashboard/projects/drafts')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-xl md:text-3xl font-bold font-title text-gray-900">Posts Favoritos</h1>
            <p className="text-xs md:text-base text-gray-400 mt-1">
              Visualize os conteúdos salvos como favoritos para este cliente.
            </p>
          </div>
        </div>
      </div>

      {/* Favorites List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {[1, 2, 3].map(i => (
             <div key={i} className="h-48 bg-gray-100 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      ) : favorites.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-gray-100 mt-6 shadow-sm">
          <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Star className="w-8 h-8 text-amber-500" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Nenhum favorito salvo!</h3>
          <p className="text-sm text-gray-400 mt-1">Os posts que você adicionar aos favoritos aparecerão aqui.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {favorites.map(favorite => (
            <div key={favorite.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md hover:border-amber-200 transition-all flex flex-col h-full group">
              <div className="p-4 border-b border-gray-100 flex justify-between items-start bg-gray-50/50">
                <div className="flex items-center gap-2 flex-wrap">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  
                  {favorite.postContent?.formato && (
                    <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wide">
                      {favorite.postContent.formato}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-2">
                  <span className="text-xs font-medium text-gray-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {favorite.createdAt?.toLocaleDateString()}
                  </span>
                  <button 
                    onClick={() => handleDeleteFavorite(favorite.id)}
                    className="text-gray-400 hover:text-red-600 transition-colors p-1 rounded-md hover:bg-red-50"
                    title="Excluir favorito"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="font-bold text-gray-900 leading-tight mb-2 line-clamp-2 group-hover:text-amber-600 transition-colors">
                  {favorite.title || 'Post Favorito'}
                </h3>
                <p className="text-sm text-gray-600 line-clamp-3 mb-3 flex-1 whitespace-pre-wrap">
                  {favorite.postContent?.legenda || favorite.postContent?.estrutura || favorite.content || favorite.description || 'Nenhum conteúdo especificado.'}
                </p>

                {/* Hashtags */}
                {favorite.hashtags && favorite.hashtags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2 mb-3">
                    {favorite.hashtags.slice(0, 3).map((tag: string, idx: number) => (
                      <span key={idx} className="text-xs text-brand-red bg-black-50 px-1.5 py-0.5 rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="pt-4 border-t border-gray-100 flex items-center justify-between mt-auto">
                  <button 
                    className="flex items-center gap-1.5 text-[10px] md:text-xs font-bold text-red-600 bg-black-50 hover:bg-red-100 border border-red-200 transition-colors px-2 py-1.5 md:px-3 md:py-1.5 rounded-lg"
                    onClick={(e) => {
                      e.stopPropagation();
                      const params = new URLSearchParams();
                      params.set('context', favorite.postContent?.estrutura || favorite.content || '');
                      params.set('postId', favorite.day || favorite.id);
                      if (partnerId) params.set('partnerId', partnerId);
                      if (favorite.projectId) params.set('projectId', favorite.projectId);
                      window.location.href = `/dashboard/creative?${params.toString()}`;
                    }}
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    Gerar Imagem
                  </button>

                  {favorite.projectId ? (
                    <button 
                      onClick={() => setSelectedFavorite(favorite)}
                      className="text-[10px] md:text-xs font-bold text-amber-600 hover:underline shrink-0 ml-2"
                    >
                      Ver Detalhes
                    </button>
                  ) : (
                    <button 
                      onClick={() => setSelectedFavorite(favorite)}
                      className="text-[10px] md:text-xs font-bold text-amber-600 hover:underline shrink-0 ml-2"
                    >
                      Ver Detalhes
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Post Details Modal */}
      {selectedFavorite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="absolute inset-0" onClick={() => setSelectedFavorite(null)}></div>
          
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden relative animate-scale-in flex flex-col">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium text-gray-400 uppercase">
                    {selectedFavorite.postContent?.formato || 'Post'}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-gray-900 leading-tight">
                  {selectedFavorite.title || 'Post Favorito'}
                </h2>
              </div>
              <button 
                onClick={() => setSelectedFavorite(null)}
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
                  {selectedFavorite.postContent?.estrutura || selectedFavorite.content || selectedFavorite.description}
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
                    onClick={() => handleCopy(selectedFavorite.postContent?.legenda || '')}
                    className="flex items-center gap-1 text-xs font-medium text-brand-red hover:text-brand-red-dark transition-colors"
                  >
                    {copied ? <CheckIcon className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copied ? 'Copiado!' : 'Copiar Legenda'}
                  </button>
                </div>
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-gray-700 whitespace-pre-wrap text-sm leading-relaxed">
                  {selectedFavorite.postContent?.legenda || 'Sem legenda sugerida'}
                </div>
              </div>

              {/* Hashtags & CTA */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Hashtags</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedFavorite.hashtags?.map((tag: string, i: number) => (
                      <span key={i} className="text-xs text-brand-red bg-black-50 px-2 py-1 rounded-md border border-red-100">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Call to Action (CTA)</h3>
                  <p className="text-sm text-gray-700 italic">
                    {selectedFavorite.postContent?.cta ? `"${selectedFavorite.postContent.cta}"` : (selectedFavorite.cta ? `"${selectedFavorite.cta}"` : 'Sem CTA')}
                  </p>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 flex-wrap">
              <button 
                className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors mr-auto"
                onClick={() => setSelectedFavorite(null)}
              >
                Fechar
              </button>

              <button 
                className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors flex items-center gap-2 shadow-sm shadow-brand-black/20"
                onClick={() => {
                  const params = new URLSearchParams();
                  params.set('context', selectedFavorite.postContent?.estrutura || selectedFavorite.content || '');
                  params.set('postId', selectedFavorite.day || selectedFavorite.id);
                  if (partnerId) params.set('partnerId', partnerId);
                  if (selectedFavorite.projectId) params.set('projectId', selectedFavorite.projectId);
                  
                  const isCarousel3 = (selectedFavorite.postContent?.formato?.toLowerCase() || '').includes('3');
                  const isCarousel5 = (selectedFavorite.postContent?.formato?.toLowerCase() || '').includes('5');
                  let quantity = 1;
                  if ((selectedFavorite.postContent?.formato?.toLowerCase() || '').includes('carrossel') || (selectedFavorite.postContent?.formato?.toLowerCase() || '').includes('carousel')) {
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

    </div>
  );
}
