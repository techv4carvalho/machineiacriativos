// src/components/studio/CreatePostCraft.tsx

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, Plus, UploadCloud, X, Save, FileText, CheckCircle2, ChevronRight, CalendarCheck, Image as ImageIcon, Fingerprint, Pen, Settings, PenBox } from 'lucide-react';
import { studioService } from '@/services/studioService';
import { httpsCallable } from 'firebase/functions';
import { functions } from '@/lib/firebase/firebaseConfig';
import { resizeImage } from '@/lib/imageUtils';
import { CreativePostLegend } from '../Dashboard-UI/CreativeStudioLegend';
import { NotificationModal, NotificationType } from '@/components/StyleTheme-UI/Layout-UI/NotificationModal';
import { CreateEditorialDialog } from '@/components/StyleTheme-UI/Studio-UI/CreateEditorialModal';
import { useAuth } from '@/providers/auth-provider';
import { useRouter } from 'next/navigation';

interface CreatePostDialogProps {
  isOpen: boolean;
  onClose: () => void;
  partnerId?: string | null;
  profileId?: string;
  
  // Dados de entrada - da Legendas ou do Editorial
  generatedPost?: { head: string, tema: string, legend: string, cta?: string } | null;
  tema?: any | null;
  
  // Controle de Editorial
  initialEditorialId?: string;
  feedBatchId?: string;
  totalQuantidade?: number;

  // Imagens vindas da Legendas (opcional, senão usa interno)
  postImages?: { id: string, type: 'url' | 'base64', url?: string, base64?: string, mimeType?: string }[];
  setPostImages?: React.Dispatch<React.SetStateAction<any[]>>;
  
  selectedStudioGroup?: any | null;
  onSuccess?: () => void;
}

export function CreatePostCraft({ 
  isOpen, 
  onClose, 
  partnerId, 
  profileId,
  generatedPost,
  tema,
  initialEditorialId,
  feedBatchId,
  totalQuantidade,
  postImages: externalPostImages,
  setPostImages: externalSetPostImages,
  selectedStudioGroup: initialStudioGroup,
  onSuccess
}: CreatePostDialogProps) {
  
  const { userProfile } = useAuth();

  const [postName, setPostName] = useState('');
  const [canal, setCanal] = useState('Instagram');
  const [ordemFeed, setOrdemFeed] = useState<number>(1);
  
  const [localPartnerId, setLocalPartnerId] = useState<string>('');
  const [partners, setPartners] = useState<{id: string, nome_empresa: string}[]>([]);
  
  const [selectedEditorialId, setSelectedEditorialId] = useState<string>('');
  const [editorials, setEditorials] = useState<any[]>([]);
  
  const [loadingAI, setLoadingAI] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  
  const [notification, setNotification] = useState<{isOpen: boolean, type: NotificationType, title: string, message: string} | null>(null);

  const router = useRouter();
  const [isEditorialModalOpen, setIsEditorialModalOpen] = useState(false);

  const [headPost, setHeadPost] = useState('');
  const [temaPost, setTemaPost] = useState('');
  const [legendPost, setLegendPost] = useState('');
  const [ctaPost, setCtaPost] = useState('');

  const headPostRef = useRef<HTMLTextAreaElement>(null);
  const legendPostRef = useRef<HTMLTextAreaElement>(null);
  const ctaPostRef = useRef<HTMLTextAreaElement>(null);

  const resizeTextarea = (textarea: HTMLTextAreaElement | null) => {
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  };

  useEffect(() => { resizeTextarea(headPostRef.current); }, [headPost]);
  useEffect(() => { resizeTextarea(legendPostRef.current); }, [legendPost]);
  useEffect(() => { resizeTextarea(ctaPostRef.current); }, [ctaPost]);
  
  const [objetivoFeed, setObjetivoFeed] = useState('');
  const [descricao, setDescricao] = useState('');

  // Unified post images state
  const [internalPostImages, setInternalPostImages] = useState<{ id: string, type: 'url' | 'base64', url?: string, base64?: string, mimeType?: string }[]>([]);
  const postImages = externalPostImages || internalPostImages;
  const setImages = externalSetPostImages || setInternalPostImages;
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Studio Selection state
  const [studioGroups, setStudioGroups] = useState<any[]>([]);
  const [selectedStudioGroup, setSelectedStudioGroup] = useState<any | null>(null);
  const [loadingGroups, setLoadingGroups] = useState(false);
  const [showStudioGallery, setShowStudioGallery] = useState(false);

  const isEditorialLocked = !!feedBatchId;

  const handleNotificationClose = () => {
    const isSuccess = notification?.type === 'success';
    setNotification(null);
    if (isSuccess) {
      onClose();
    }
  };

  useEffect(() => {
    if (isOpen) {
      setLocalPartnerId(partnerId || 'uso-pessoal');
      setSelectedEditorialId(feedBatchId || initialEditorialId || '');
      setSelectedStudioGroup(initialStudioGroup || null);
      
      if (userProfile) {
        studioService.getAssignedPartners(userProfile).then(setPartners);
      }

      // Populate from tema (Editorial Page)
      if (tema) {
        setPostName(tema.name || `Post: ${tema.tema_post || ''}`);
        setTemaPost(tema.tema_post || '');
        if (tema.qnt_post) setOrdemFeed(tema.qnt_post);
        setHeadPost(tema.head_post || '');
        setLegendPost(tema.legend_post || '');
        setCtaPost(tema.cta_post || '');
        setCanal(tema.canal || 'Instagram');
        setObjetivoFeed(tema.objetivo_feed || '');
        setDescricao(tema.descricao || '');
        
        const initialImages: any[] = [];
        if (tema.imagesUrls && tema.imagesUrls.length > 0) {
          tema.imagesUrls.forEach((url: string, index: number) => {
            if (url.startsWith('data:')) {
              const parts = url.split(',');
              const base64Str = parts[1];
              const mimeType = parts[0].split(';')[0].split(':')[1];
              initialImages.push({ id: `upload-${index}-${Date.now()}`, type: 'base64', base64: base64Str, mimeType });
            } else {
              initialImages.push({ id: `url-${index}-${Date.now()}`, type: 'url', url });
            }
          });
        } else if (tema.imageBase64) {
          initialImages.push({ id: `base64-0-${Date.now()}`, type: 'base64', base64: tema.imageBase64, mimeType: tema.mimeType || 'image/png' });
        }
        if (!externalPostImages) setImages(initialImages);
      } 
      // Populate from generatedPost (Legendas Page)
      else if (generatedPost) {
        setPostName(`Post: ${generatedPost.tema}`);
        setHeadPost(generatedPost.head);
        setTemaPost(generatedPost.tema);
        setLegendPost(generatedPost.legend);
        setCtaPost(generatedPost.cta || '');
      } else {
         // Reset for safety
         setPostName('');
         setHeadPost('');
         setTemaPost('');
         setLegendPost('');
         setCtaPost('');
      }
    }
  }, [isOpen, partnerId, userProfile, generatedPost, tema, initialStudioGroup, initialEditorialId, feedBatchId, externalPostImages, setImages]);

  useEffect(() => {
    if (isOpen && localPartnerId && localPartnerId !== 'uso-pessoal') {
      if (!isEditorialLocked) {
        studioService.getEditorialsByPartner(localPartnerId).then(setEditorials);
      }
      if (showStudioGallery && studioGroups.length === 0) {
        setLoadingGroups(true);
        studioService.getGeneratedImageGroups(localPartnerId).then(setStudioGroups).finally(() => setLoadingGroups(false));
      }
    } else {
      setEditorials([]);
      if (!isEditorialLocked) setSelectedEditorialId('');
      setStudioGroups([]);
    }
  }, [isOpen, localPartnerId, showStudioGallery, studioGroups.length, isEditorialLocked]);

  const handleGenerateContent = async () => {
    setLoadingAI(true);
    try {
      const contextText = `Escreva um post para a linha editorial. 
Tema do Post: ${temaPost || tema?.tema_post || ''}. 
Descrição Estratégica: ${descricao || tema?.descricao || ''}`;

      const payloadImages: { base64: string, mimeType: string }[] = [];
      let slideTexts = '';

      postImages.forEach((img, i) => {
        if (img.type === 'base64') {
          payloadImages.push({ base64: img.base64!, mimeType: img.mimeType! });
        } else if (img.type === 'url') {
          const studioImg = selectedStudioGroup?.images?.find((si: any) => si.url === img.url);
          if (studioImg && (studioImg.refinedPrompt || studioImg.originalPrompt)) {
            slideTexts += `\nSlide ${i+1}: ${studioImg.refinedPrompt || studioImg.originalPrompt}`;
          }
        }
      });

      const generateLegendCall = httpsCallable(functions, 'generateLegend');
      const result = await generateLegendCall({
        contextText,
        images: payloadImages.length > 0 ? payloadImages : undefined,
        slideTexts: slideTexts || undefined,
        objetivoPost: objetivoFeed || tema?.objetivo_feed
      });
      
      const data = result.data as any;
      if (data.success) {
        setHeadPost(data.head || data.titulo || '');
        setTemaPost(data.tema || temaPost || '');
        setLegendPost(data.legend || data.legenda || '');
        setCtaPost(data.cta || '');
        
        if (!data.head && !data.titulo && !data.legend && !data.legenda) {
          alert('Aviso: A inteligência artificial não retornou o texto esperado. Tente gerar novamente.');
        }
      } else {
        console.error('Falha na geração:', data.error);
        alert('Erro ao gerar conteúdo: ' + (data.error || 'Erro desconhecido.'));
      }
    } catch (error) {
      console.error('Erro na IA:', error);
      setNotification({ isOpen: true, type: 'error', title: 'Erro', message: 'Erro ao gerar conteúdo com a Inteligência Artificial.' });
    } finally {
      setLoadingAI(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postName.trim() || !localPartnerId || !selectedEditorialId) return;

    setLoadingSave(true);
    try {
      const { ref, uploadString, getDownloadURL } = await import('firebase/storage');
      const { storage } = await import('@/lib/firebase/firebaseConfig');
      const urls: string[] = [];
      for (const img of postImages) {
        if (img.type === 'url') {
          urls.push(img.url!);
        } else if (img.type === 'base64') {
          try {
            const imageRef = ref(storage, `partners/${localPartnerId}/posts/${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`);
            await uploadString(imageRef, img.base64!, 'base64', { contentType: img.mimeType || 'image/jpeg' });
            const downloadUrl = await getDownloadURL(imageRef);
            urls.push(downloadUrl);
          } catch (e) {
            console.error('Failed to upload image:', e);
          }
        }
      }
      const firstBase64 = postImages.find(img => img.type === 'base64');

      let metadataRef: any = null;
      if (selectedStudioGroup) {
        metadataRef = {
          groupId: selectedStudioGroup.groupId,
          modelUsed: selectedStudioGroup.modelUsed,
          isCarousel: selectedStudioGroup.isCarousel,
          contentData: selectedStudioGroup.images.map((img: any) => ({
             originalPrompt: img.originalPrompt || '',
             refinedPrompt: img.refinedPrompt || '',
             storagePath: img.storagePath || ''
          }))
        };
      } else if (tema?.generatedContentMetadata) {
        metadataRef = tema.generatedContentMetadata;
      }

      const postData: any = {
        name: postName,
        canal,
        objetivo_feed: objetivoFeed || tema?.objetivo_feed || '',
        head_post: headPost,
        tema_post: temaPost,
        legend_post: legendPost,
        cta_post: ctaPost,
        imageBase64: firstBase64 ? firstBase64.base64 : null,
        mimeType: firstBase64 ? firstBase64.mimeType : null,
        id_preview_feed: selectedEditorialId,
        qnt_post: ordemFeed,
        status: 'draft',
        imagesUrls: urls.length > 0 ? urls : null,
        generatedContentMetadata: metadataRef
      };

      if (isEditorialLocked) {
        postData.id_ord = `${feedBatchId}-ord-${String(ordemFeed).padStart(4, '0')}`;
      }

      if (tema?.id) {
        await studioService.updateEditorialPost(localPartnerId, selectedEditorialId, tema.id, postData);
      } else {
        await studioService.createCronoPreview(localPartnerId, postData);
      }

      setNotification({ isOpen: true, type: 'success', title: 'Sucesso', message: 'Post salvo com sucesso!' });
    } catch (error) {
      console.error('Erro ao salvar post:', error);
      setNotification({ isOpen: true, type: 'error', title: 'Erro', message: 'Erro ao salvar post.' });
    } finally {
      setLoadingSave(false);
    }
  };

  const currentEditorial = editorials.find(ed => ed.id === selectedEditorialId);
  const currentTotalQuantidade = isEditorialLocked ? totalQuantidade : (currentEditorial?.qnt_post || 0);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!isOpen || !mounted) return null;

  const modalContent = (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in p-4 overflow-y-auto">
      <div className="absolute inset-0 z-0" onClick={onClose}></div>

      <div className="card-bg-light w-full max-w-2xl relative animate-scale-in z-10 flex flex-col my-8 max-h-[90vh] rounded-2xl md:rounded-3xl overflow-hidden shadow-[0_0_40px_rgba(0,0,0,0.5)]">
        
        {/* Header Premium */}
        <div className="p-4 md:p-8 border-b border-white/10 flex items-center justify-between shrink-0 bg-white/5">
           <div className="flex items-center gap-3 md:gap-4">
             <div 
               className="relative w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-md transition-all border border-transparent flex items-center justify-center bg-[#151515]"
               style={{ boxShadow: "4px 4px 8px #0a0a0a, -4px -4px 8px #222222" }}
             >
               <CalendarCheck className="w-5 h-5 md:w-6 md:h-6 text-gray-400" />
             </div>
             <div>
               <h3 className="text-base md:text-xl font-title font-semibold text-white">
                  Criar Post
               </h3>
               <p className="text-[10px] md:text-xs font-sans text-gray-400 mt-1">Configure e salve seu post.</p>
             </div>
           </div>
          <button 
            onClick={onClose} 
            className="p-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded-md text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4 md:w-5 md:h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 md:p-8 overflow-y-auto custom-scrollbar flex-1 space-y-4 md:space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
            {/* Cliente (Somente se não for locked) */}
            {!isEditorialLocked && (
              <div className="space-y-1.5 md:col-span-1">
                <label className="text-[10px] md:text-xs font-title uppercase tracking-wide flex items-center h-[18px]">
                  Cliente
                </label>
                <select
                  value={localPartnerId}
                  onChange={(e) => setLocalPartnerId(e.target.value)}
                  className="w-full p-3 md:p-4 card-bg-light border border-white/10 rounded-md focus:ring-0 outline-none text-sm md:text-base font-medium text-white cursor-pointer [&>option]:bg-[#1a1a1a] [&>option]:text-white"
                >
                  <option value="uso-pessoal">Uso Pessoal</option>
                  {partners.map(p => (
                    <option key={p.id} value={p.id}>{p.nome_empresa}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Editorial Post (Somente se não for locked) */}
            {!isEditorialLocked && (
              <div className="space-y-1.5 md:col-span-1">
                <label className="text-[10px] md:text-xs font-title uppercase tracking-wide flex items-center h-[18px]">
                  Editorial
                </label>
                <div className="flex items-center gap-2 md:gap-3">
                  <select
                    value={selectedEditorialId}
                    onChange={(e) => setSelectedEditorialId(e.target.value)}
                    className="flex-1 p-3 md:p-4 card-bg-light border border-white/10 rounded-md focus:ring-0 outline-none text-sm md:text-base font-medium text-white cursor-pointer [&>option]:bg-[#1a1a1a] [&>option]:text-white"
                    required
                  >
                    <option value="" disabled>Selecione Planner</option>
                    {editorials.map(ed => (
                      <option key={ed.id} value={ed.id}>{ed.name} ({ed.qnt_post} posts)</option>
                    ))}
                  </select>
                  <button 
                    type="button"
                    onClick={() => setIsEditorialModalOpen(true)}
                    disabled={!localPartnerId}
                    className="bg-white/5 hover:bg-white/10 border border-brand-red/50 p-2 md:p-2 aspect-square rounded-md text-white disabled:opacity-50 transition-colors shrink-0 flex items-center justify-center"
                    title="Criar novo editorial"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] md:text-xs font-title uppercase tracking-wide">Nome Post</label>
              <input
                type="text"
                value={postName}
                onChange={(e) => setPostName(e.target.value)}
                className="w-full p-3 md:p-4 card-bg-light rounded-md focus:ring-0 focus:ring-brand-red/50 focus:border-brand-red outline-none text-sm md:text-base font-medium text-white"
                required
              />
            </div>
          </div>

          {/* Campos Título, Tema e Legenda Sugestão (Conteúdo) */}
          <div className="space-y-3 md:space-y-4 pt-4 md:pt-6 mt-4 md:mt-6 border-t border-white/10 animate-fade-in">
            <div className="flex items-center justify-between mb-2 md:mb-4">
              <h4 className="flex items-center gap-2 text-md md:text-base font-title text-white">
                <Settings className="w-4 h-4 md:w-5 md:h-6 text-gray-400" />
                Diretriz Publicação
              </h4>
              <button 
                 type="button"
                 onClick={handleGenerateContent}
                 disabled={loadingAI}
                 className="text-xs md:text-sm font-title text-white bg-white/5 hover:bg-white/10 border border-brand-red/50 px-4 py-2 md:px-6 md:py-2.5 rounded-md transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
              >
                 {loadingAI ? (
                   <><Loader2 className="w-4 h-4 animate-spin text-white" /> Gerando.....</>
                 ) : (
                   <>Gerar Legenda</>
                 )}
              </button>
            </div>
            
            <div className="space-y-1.5">
              <label className="text-[10px] md:text-xs font-title uppercase tracking-wide">Título</label>
              <textarea
                ref={headPostRef}
                value={headPost}
                onChange={(e) => {
                  setHeadPost(e.target.value);
                  resizeTextarea(e.target);
                }}
                className="w-full p-3 md:p-4 card-bg-light rounded-md focus:ring-0 focus:ring-brand-red/50 focus:border-brand-red outline-none resize-none min-h-[50px] overflow-hidden text-sm md:text-base font-medium text-white font-bold"
                placeholder="Ex: Título chamativo"
                rows={1}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] md:text-xs font-title uppercase tracking-wide">Tema</label>
              <input
                type="text"
                value={temaPost}
                onChange={(e) => setTemaPost(e.target.value)}
                className="w-full p-3 md:p-4 card-bg-light rounded-md focus:ring-0 focus:ring-brand-red/50 focus:border-brand-red outline-none text-sm md:text-base font-medium text-white"
                placeholder="Ex: Assunto do post"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] md:text-xs font-title uppercase tracking-wide">Legenda</label>
              <textarea
                ref={legendPostRef}
                value={legendPost}
                onChange={(e) => {
                  setLegendPost(e.target.value);
                  resizeTextarea(e.target);
                }}
                className="w-full p-3 md:p-4 card-bg-light rounded-md focus:ring-0 focus:ring-brand-red/50 focus:border-brand-red outline-none resize-none min-h-[100px] overflow-hidden text-sm md:text-base text-white leading-relaxed"
                placeholder="Escreva a legenda..."
                rows={3}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] md:text-xs font-title uppercase tracking-wide">Call to Action (CTA)</label>
              <textarea
                ref={ctaPostRef}
                value={ctaPost}
                onChange={(e) => {
                  setCtaPost(e.target.value);
                  resizeTextarea(e.target);
                }}
                className="w-full p-3 md:p-4 card-bg-light rounded-md focus:ring-0 focus:ring-brand-red/50 focus:border-brand-red outline-none resize-none min-h-[50px] overflow-hidden text-sm md:text-base font-medium text-brand-red placeholder:text-brand-red/50"
                placeholder="Ex: Clique no link da bio..."
                rows={2}
              />
            </div>
          </div>

          {/* Contexto Estratégico (Se existir via Tema) */}
          {tema && (objetivoFeed || descricao) && (
            <div className="bg-brand-red/5 p-3 md:p-4 rounded-xl md:rounded-2xl border border-brand-red/10">
              {objetivoFeed && (
                <div className="flex items-center gap-2 mb-1.5">
                   <span className="text-[10px] md:text-xs font-title px-2 py-0.5 rounded-md bg-brand-red/20 text-brand-red uppercase tracking-wider">
                     Objetivo: {objetivoFeed}
                   </span>
                </div>
              )}
              <p className="text-[11px] md:text-sm text-gray-300 font-medium leading-relaxed">
                <strong className="text-white">Orientação estratégica:</strong> {descricao || 'Sem descrição estratégica cadastrada.'}
              </p>
            </div>
          )}

          {/* Componente images.slides */}
          <div className="card-bg-light p-3 md:p-4 rounded-xl md:rounded-2xl">
             <CreativePostLegend
               contextText={descricao || ''}
               setContextText={() => {}} // Não editável aqui, context vem do tema
               postImages={postImages}
               setPostImages={setImages}
               showStudioGallery={showStudioGallery}
               setShowStudioGallery={setShowStudioGallery}
               selectedPartnerId={localPartnerId !== 'uso-pessoal' ? localPartnerId : ''}
               loadingGroups={loadingGroups}
               studioGroups={studioGroups}
               selectedStudioGroup={selectedStudioGroup}
               setSelectedStudioGroup={setSelectedStudioGroup}
               hideContext={true}
               hideGenerateButton={true}
               hideHeader={true}
             />
          </div>



        </div>

        {/* Footer Actions */}
        <div className="p-4 md:p-8 border-t border-white/10 bg-white/5 rounded-md flex gap-3 md:gap-4 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-6 py-2.5 md:px-8 md:py-3 text-sm md:text-base font-sans text-white bg-white/5 border border-white/10 rounded-md hover:bg-white/10 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={loadingSave || !postName || !localPartnerId || !selectedEditorialId || !headPost}
            className="flex-1 px-6 py-2.5 md:px-8 md:py-3 text-sm md:text-base font-sans text-white bg-brand-red/50 hover:bg-brand-red rounded-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-[0_0_10px_rgba(245,72,20,0.3)]"
          >
            {loadingSave ? <><Loader2 className="w-4 h-4 animate-spin" /> Salvando...</> : <>Salvar Post</>}
          </button>
        </div>

      </div>

      {notification && (
        <NotificationModal
          isOpen={notification.isOpen}
          onClose={() => {
            handleNotificationClose();
            if (notification.type === 'success') {
              onSuccess?.();
              onClose();
            }
          }}
          type={notification.type}
          title={notification.title}
          message={notification.message}
          buttonText={notification.type === 'success' ? "Ver Planner" : "Entendido"}
          onConfirm={notification.type === 'success' ? () => {
             handleNotificationClose();
             onSuccess?.();
             onClose();
             const targetEditorial = feedBatchId || selectedEditorialId;
             if (targetEditorial && localPartnerId) {
                router.push(`/dashboard/editorial/${targetEditorial}?partnerId=${localPartnerId}`);
             } else {
                router.push(`/dashboard/folderplanner?partnerId=${localPartnerId}`);
             }
          } : undefined}
          cancelText="Fechar"
        />
      )}

      <CreateEditorialDialog 
        isOpen={isEditorialModalOpen}
        onClose={() => setIsEditorialModalOpen(false)}
        partnerId={localPartnerId || ''}
        onSuccess={(newId) => {
          if (localPartnerId) {
            studioService.getEditorialsByPartner(localPartnerId).then(data => {
              setEditorials(data);
              setSelectedEditorialId(newId);
            });
          }
        }}
      />
    </div>
  );

  return createPortal(modalContent, document.body);
}
