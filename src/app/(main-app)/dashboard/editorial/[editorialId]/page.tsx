/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter, useParams } from 'next/navigation';
import { ListTree, Sparkles, Plus, Loader2, ArrowLeft, CalendarDays, Target, FileText, Image as ImageIcon, X, Trash2, LayoutGrid } from 'lucide-react';
import { studioService } from '@/services/studioService';
import { httpsCallable } from 'firebase/functions';
import { functions } from '@/lib/firebase/firebaseConfig';
import { NotificationModal } from '@/components/StyleTheme-UI/Layout-UI/NotificationModal';
import { EditorialAddPostCard, EditorialDraftCard } from '@/components/StyleTheme-UI/Studio-UI/EditorialGridCards';
import { CreatePostCraft } from '@/components/StyleTheme-UI/Studio-UI/CreatePostCraft';
import { InstagramPostCard } from '@/components/StyleTheme-UI/Studio-UI/InstagramPostCard';

export default function EditorialDetailPage() {
  const params = useParams();
  const editorialId = params.editorialId as string;
  const searchParams = useSearchParams();
  const partnerId = searchParams.get('partnerId');
  const router = useRouter();

  const [editorial, setEditorial] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [partnerContext, setPartnerContext] = useState<string>('');
  const [partnerName, setPartnerName] = useState<string>('studio_v4');
  
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Modal para Gerar Post Manual Avulso
  const [isManualPostModalOpen, setIsManualPostModalOpen] = useState(false);
  const [manualPostOrdem, setManualPostOrdem] = useState<number>(0);
  const [manualPostTema, setManualPostTema] = useState('');
  const [manualPostDesc, setManualPostDesc] = useState('');

  // Modal para Gerar Post Individual
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [selectedPostTheme, setSelectedPostTheme] = useState<any>(null);

  // Modal Detalhes do Post (Instagram Layout)
  const [selectedInstagramPost, setSelectedInstagramPost] = useState<any>(null);

  const [notification, setNotification] = useState<{
    isOpen: boolean;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
    onConfirm?: () => void;
    cancelText?: string;
  } | null>(null);

  useEffect(() => {
    if (partnerId && editorialId) {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partnerId, editorialId]);

  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Load Editorial
      const ed = await studioService.getEditorialById(partnerId!, editorialId);
      setEditorial(ed);

      // 2. Load Posts
      const p = await studioService.getPostsByEditorial(partnerId!, editorialId);
      setPosts(p);

      // 3. Load Context for AI
      const partnerDoc = await studioService.getPartnerById(partnerId!);
      if (partnerDoc) {
         setPartnerContext(`Nicho: ${partnerDoc.nicho || 'Não definido'}. Detalhes: ${partnerDoc.descricao || ''}`);
         setPartnerName(partnerDoc.nome_empresa || 'studio_v4');
      }
    } catch (error) {
      console.error('Error loading editorial data', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateEditorial = async () => {
    if (!editorial || !partnerId) return;
    
    setGenerating(true);
    try {
      const existingCount = posts.length;
      const remainingCount = editorial.qnt_post - existingCount;

      if (remainingCount <= 0) {
        setNotification({
          isOpen: true,
          type: 'warning',
          title: 'Aviso',
          message: 'Este editorial já possui todos os posts planejados.'
        });
        setGenerating(false);
        return;
      }

      // Prepara os posts existentes para enviar como contexto
      const existingPostsContext = posts.map(p => ({
         qnt_post: p.qnt_post,
         tema_post: p.tema_post,
         descricao: p.descricao || p.head_post || 'Post adicionado manualmente'
      }));

      const generateFeedCall = httpsCallable(functions, 'generateFeed');
      const result = await generateFeedCall({
        context: partnerContext,
        objetivo: editorial.objetivo_feed,
        quantidade: editorial.qnt_post,
        existingPosts: existingPostsContext.length > 0 ? existingPostsContext : undefined
      });

      const data = result.data as any;
      if (data.success && data.temas) {
        // Salvar os temas gerados como "drafts" vazios no banco atrelados a esse editorial
        const promises = data.temas.map((tema: any) => {
          return studioService.createCronoPreview(partnerId, {
            id_preview_feed: editorialId,
            qnt_post: tema.qnt_post,
            name: `Draft: ${tema.tema_post.substring(0, 30)}...`,
            tema_post: tema.tema_post,
            descricao: tema.descricao,
            objetivo_feed: tema.objetivo_feed,
            status: 'draft',
            canal: 'Instagram'
          });
        });

        await Promise.all(promises);
        await loadData();
      } else {
        setNotification({
          isOpen: true,
          type: 'error',
          title: 'Erro',
          message: 'Erro ao gerar temas da linha editorial.'
        });
      }
    } catch (error: any) {
      console.error('Erro na cloud function:', error);
      setNotification({
        isOpen: true,
        type: 'error',
        title: 'Erro na Geração',
        message: 'A quantidade de posts já foi atingida ou houve um erro no agente: ' + error.message
      });
    } finally {
      setGenerating(false);
    }
  };

  const handleAddManualPost = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!editorial || !partnerId || manualPostOrdem === 0) return;

    try {
      await studioService.createCronoPreview(partnerId, {
        id_preview_feed: editorialId,
        qnt_post: manualPostOrdem,
        name: `Post Manual ${manualPostOrdem}`,
        tema_post: manualPostTema || 'Tópico Manual',
        descricao: manualPostDesc || 'Definido manualmente',
        objetivo_feed: editorial.objetivo_feed,
        status: 'draft',
        canal: 'Instagram'
      });
      setIsManualPostModalOpen(false);
      setManualPostTema('');
      setManualPostDesc('');
      setManualPostOrdem(0);
      await loadData();
    } catch (e) {
      console.error("Erro ao criar draft manual:", e);
    }
  };

  const handleDeleteDraft = async (postId: string) => {
    setNotification({
      isOpen: true,
      type: 'warning',
      title: 'Atenção',
      message: 'Tem certeza que deseja apagar este tema gerado?',
      cancelText: 'Cancelar',
      onConfirm: async () => {
        setNotification(null);
        try {
          await studioService.deleteEditorialPost(partnerId!, editorialId, postId);
          await loadData();
        } catch (e) {
          console.error('Erro ao deletar post:', e);
        }
      }
    });
  };

  const handleOrderChange = async (postId: string, newOrder: number) => {
    if (!partnerId) return;
    try {
      const postToMove = posts.find(p => p.id === postId);
      const postAtTarget = posts.find(p => Number(p.qnt_post) === newOrder);
      
      if (postAtTarget && postToMove) {
         const oldOrder = Number(postToMove.qnt_post);
         await studioService.updateEditorialPost(partnerId, editorialId, postAtTarget.id, { qnt_post: oldOrder });
         await studioService.updateEditorialPost(partnerId, editorialId, postId, { qnt_post: newOrder });
      } else {
         await studioService.updateEditorialPost(partnerId, editorialId, postId, { qnt_post: newOrder });
      }
      loadData();
    } catch (error) {
      console.error('Erro ao reordenar post:', error);
    }
  };

  const getAvailableSlots = () => {
    if (!editorial) return [];
    const used = posts.map(p => p.qnt_post);
    return Array.from({ length: editorial.qnt_post }, (_, i) => i + 1).filter(n => !used.includes(n));
  };

  const handleOpenPostGenerator = (post: any) => {
    setSelectedPostTheme(post);
    setIsPostModalOpen(true);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-10 h-10 text-brand-red animate-spin mb-4" />
        <p className="text-gray-400 font-medium">Carregando jornada do feed...</p>
      </div>
    );
  }

  if (!editorial) {
    return (
      <div className="p-6">
        <p className="text-gray-400">Editorial não encontrado.</p>
        <button onClick={() => router.back()} className="mt-4 text-brand-red font-bold">Voltar</button>
      </div>
    );
  }

  return (
    <div className="space-y-6 md:space-y-8 pb-12 animate-fade-in p-2 md:p-6">
      
      {/* Header Premium Flutuante */}
      <div className="flex flex-col gap-6">
         <button 
           onClick={() => {
              const d = editorial.createdAt?.toDate ? editorial.createdAt.toDate() : new Date(editorial.createdAt);
              const monthKey = `${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
              router.push(`/dashboard/folderplanner?partnerId=${partnerId}&month=${monthKey}`);
           }} 
           className="flex items-center gap-2 text-xs font-title font-semibold text-white uppercase tracking-wide hover:text-brand-red transition-colors w-fit"
         >
           <ArrowLeft className="w-4 h-4" /> Voltar
         </button>

         <div className="flex flex-col">
            <h1 className="text-xl md:text-3xl font-semibold font-title text-white tracking-tight">
              Editorial Planner
            </h1>
            <p className="text-gray-400 font-sans text-sm mt-1">Organize, edite e crie grades de publicações completa.</p>
         </div>

         {/* Componente Detalhes do Editorial */}
         <div className="card-dark-glass border border-white/5 rounded-xl p-5 md:p-6 shadow-sm grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            <div>
              <span className="text-xs text-gray-400 font-title font-semibold uppercase block mb-1">Nome</span>
              <span className="text-sm font-sans text-white">{editorial.name}</span>
            </div>
            <div>
              <span className="text-xs text-gray-400 font-title font-semibold uppercase block mb-1">Objetivo</span>
              <span className="text-sm font-sans text-white">{editorial.objetivo_feed}</span>
            </div>
            <div>
              <span className="text-xs text-gray-400 font-title font-semibold uppercase block mb-1">Post</span>
              <span className="text-sm font-sans text-white">{editorial.qnt_post}</span>
            </div>
            <div>
              <span className="text-xs text-gray-400 font-title font-semibold uppercase block mb-1">Criado</span>
              <span className="text-sm font-sans text-white">
                {editorial.createdAt?.toDate ? editorial.createdAt.toDate().toLocaleDateString('pt-BR') : new Date(editorial.createdAt).toLocaleDateString('pt-BR')}
              </span>
            </div>
         </div>
      </div>

      {/* Grid de Posts da Jornada */}
      <div className="mt-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
             <div className="shrink-0 w-12 h-12 rounded-md bg-white/5 flex items-center justify-center border border-white/10">
                <LayoutGrid className="w-5 h-5 text-gray-400" />
             </div>
             <div>
               <h3 className="text-lg md:text-xl font-title font-semibold text-white flex items-center gap-3">
                  Grade Posts
                  <span className="text-sm font-bold text-gray-400 hidden md:block border-l border-white/10 pl-3">
                    {posts.length}/{editorial.qnt_post}
                  </span>
               </h3>
             </div>
          </div>
          
          <div className="flex items-center gap-2 w-full md:w-auto">
             <button 
               onClick={() => {
                 const available = getAvailableSlots();
                 handleOpenPostGenerator({
                   tema_post: '',
                   objetivo_feed: editorial.objetivo_feed,
                   descricao: '',
                   qnt_post: available[0] || 1
                 });
               }}
               disabled={posts.length >= editorial.qnt_post}
               className="bg-brand-red/50 hover:bg-brand-red border border-brand-red/50 text-white font-sans text-[10px] md:text-xs px-4 py-2 rounded-md transition-all shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-50 h-10 flex-1 md:flex-none"
             >
               <Plus className="w-4 h-4" /> POST
             </button>
             <button 
               onClick={handleGenerateEditorial}
               disabled={generating || posts.length >= editorial.qnt_post}
               className="bg-white/5 hover:bg-brand-red/50 border border-brand-red/50 text-white font-sans text-[10px] md:text-xs px-6 py-2 rounded-md hover:brightness-110 transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-50 h-10 flex-1 md:flex-none"
             >
               GERAR TEMAS
             </button>
          </div>
        </div>

        {(() => {
          const totalSlots = editorial?.qnt_post || 0;
          
          const renderItems: any[] = [];
          const usedSlots = new Set<number>();
          
          posts.forEach((post, idx) => {
             // Garante que o slot seja numérico. Se não existir, assume o index + 1
             const slot = Number(post.qnt_post) || (idx + 1);
             usedSlots.add(slot);
             renderItems.push({ type: 'post', post, slotIndex: slot, id: post.id });
          });
          
          // Calcula exatamente quantos slots faltam
          let emptySlotsToAdd = Math.max(0, totalSlots - posts.length);
          let currentSlot = 1;
          
          while (emptySlotsToAdd > 0) {
            if (!usedSlots.has(currentSlot)) {
              renderItems.push({ type: 'empty', slotIndex: currentSlot, id: `empty-${currentSlot}` });
              usedSlots.add(currentSlot);
              emptySlotsToAdd--;
            }
            currentSlot++;
          }
          
          renderItems.sort((a, b) => {
             const valA = a.slotIndex;
             const valB = b.slotIndex;
             if (sortOrder === 'asc') return valA - valB;
             return valB - valA;
          });

          if (renderItems.length === 0) {
            return (
              <div className="flex flex-col items-center justify-center py-16 bg-white border border-gray-100 rounded-3xl border-dashed">
                <LayoutGrid className="w-12 h-12 text-gray-300 mb-4" />
                <h3 className="text-gray-900 font-bold text-lg">Nenhum Post Criado</h3>
                <p className="text-gray-400 text-sm mt-2 text-center max-w-sm mb-6">
                  Este editorial não possui posts planejados ou gerados.
                </p>
              </div>
            );
          }

          return (
            <div className="max-w-5xl mx-auto w-full">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 place-items-center">
                {renderItems.map((item, index) => {
                  if (item.type === 'empty') {
                     return (
                       <EditorialAddPostCard
                         key={item.id}
                         slotIndex={item.slotIndex}
                         onAddClick={() => {
                           handleOpenPostGenerator({
                             tema_post: '',
                             objetivo_feed: editorial.objetivo_feed,
                             descricao: '',
                             qnt_post: item.slotIndex
                           });
                         }}
                       />
                     );
                  }

                  const post = item.post;
                  const isComplete = !!post.legend_post;
                
                  if (isComplete) {
                    return (
                      <div key={item.id} className="w-full max-w-xs mx-auto h-full flex flex-col">
                        <InstagramPostCard
                          post={post}
                          partnerId={partnerId!}
                          editorialId={editorialId}
                          partnerName={partnerName}
                          onDeleteSuccess={loadData}
                          totalSlots={totalSlots}
                          onOrderChange={(newOrder) => handleOrderChange(post.id, newOrder)}
                        />
                      </div>
                    );
                  }

                  return (
                    <EditorialDraftCard
                      key={item.id}
                      post={post}
                      onGenerate={() => handleOpenPostGenerator(post)}
                      onDelete={() => handleDeleteDraft(post.id)}
                    />
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>

      {isPostModalOpen && selectedPostTheme && partnerId && (
         <CreatePostCraft 
            isOpen={isPostModalOpen}
            onClose={() => {
              setIsPostModalOpen(false);
              loadData(); // recarrega a grid para atualizar de pendente -> pronto
            }}
            tema={selectedPostTheme}
            feedBatchId={editorialId}
            totalQuantidade={editorial.qnt_post}
            partnerId={partnerId}
         />
      )}

      {/* Modal Post Manual Avulso */}
      {isManualPostModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
          <div className="absolute inset-0" onClick={() => setIsManualPostModalOpen(false)}></div>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative animate-scale-in z-10 border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Plus className="w-5 h-5 text-brand-red" />
                Criar Post
              </h3>
              <button onClick={() => setIsManualPostModalOpen(false)} className="p-2 hover:bg-gray-200 rounded-full text-gray-400 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleAddManualPost} className="p-6 space-y-5">
              
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wide">Ordem do Post (Slot)</label>
                <select
                  id="id_ord"
                  value={manualPostOrdem}
                  onChange={(e) => setManualPostOrdem(Number(e.target.value))}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-0 focus:ring-brand-red/20 focus:border-brand-red outline-none text-sm cursor-pointer"
                  required
                >
                  <option value={0} disabled>Selecione um Slot Vazio</option>
                  {getAvailableSlots().map(slot => (
                    <option key={slot} value={slot}>Post 0{slot}</option>
                  ))}
                  {/* Se um slot já foi passado pré-selecionado pelo grid, garantir que ele esteja nas opções */}
                  {manualPostOrdem !== 0 && !getAvailableSlots().includes(manualPostOrdem) && (
                    <option value={manualPostOrdem}>Post 0{manualPostOrdem}</option>
                  )}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wide">Tema do Post</label>
                <input
                  type="text"
                  value={manualPostTema}
                  onChange={(e) => setManualPostTema(e.target.value)}
                  placeholder="Ex: 5 dicas para melhorar o engajamento"
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-0 focus:ring-brand-red/20 focus:border-brand-red outline-none text-sm"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wide">Breve Descrição (Opcional)</label>
                <textarea
                  value={manualPostDesc}
                  onChange={(e) => setManualPostDesc(e.target.value)}
                  placeholder="Descreva a ideia central..."
                  rows={3}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-0 focus:ring-brand-red/20 focus:border-brand-red outline-none text-sm resize-none"
                ></textarea>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={manualPostOrdem === 0}
                  className="w-full bg-brand-red text-white font-bold py-3.5 rounded-xl hover:bg-brand-red-dark transition-all disabled:opacity-50"
                >
                  Criar Post
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
