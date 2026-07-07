import React from 'react';
import { Plus, FileText } from 'lucide-react';

interface EditorialAddPostCardProps {
  slotIndex: number;
  onAddClick: () => void;
}

export function EditorialAddPostCard({ slotIndex, onAddClick }: EditorialAddPostCardProps) {
  return (
    <div 
      onClick={onAddClick}
      className="p-4 bg-white/5 border border-white/10 border-dashed rounded-xl flex flex-col items-center justify-center min-h-[180px] max-w-xs mx-auto w-full group transition-all hover:bg-white/10 cursor-pointer h-full"
    >
      <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-sm">
        <Plus className="w-6 h-6 text-brand-red group-hover:text-white" />
      </div>
      <h4 className="text-sm text-white mb-1 font-title">CRIAR POST</h4>
    </div>
  );
}

interface EditorialDraftCardProps {
  post: any;
  onGenerate: () => void;
  onDelete: () => void;
}

export function EditorialDraftCard({ post, onGenerate, onDelete }: EditorialDraftCardProps) {
  return (
    <div className="group card-premium p-4 bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-md hover:border-gray-300 transition-all flex flex-col h-full relative overflow-hidden max-w-xs mx-auto w-full min-h-[180px]">
      <div className="absolute top-0 right-0 w-20 h-20 bg-brand-red/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover:bg-brand-red/10 transition-colors duration-500"></div>
      
      <div className="flex items-start gap-3 mb-2 relative z-10">
         <div className="shrink-0 w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center border border-gray-100 group-hover:bg-brand-red/5 group-hover:border-brand-red/20 transition-all duration-500">
           <FileText className="w-3.5 h-3.5 text-gray-400 group-hover:text-brand-red transition-colors" />
         </div>
         <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-0.5">
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
                POST 0{post.qnt_post || '?'}
              </span>
              <span className="text-[9px] font-bold text-brand-red uppercase tracking-wider">Sugestão</span>
            </div>
            <h4 className="font-bold text-gray-900 text-xs group-hover:text-brand-red transition-colors leading-tight line-clamp-2">
               {post.tema_post}
            </h4>
         </div>
      </div>
      
      <div className="flex flex-col flex-1 mb-3 mt-1 relative z-10">
        <p className="text-[10px] text-gray-400 line-clamp-2 leading-relaxed">
          {post.descricao || post.head_post || "Sem descrição"}
        </p>
      </div>

      <div className="mt-auto pt-3 border-t border-gray-50 relative z-10 grid grid-cols-2 gap-2">
        <button 
          onClick={onGenerate}
          className="w-full text-center text-[10px] font-bold text-white bg-gray-900 hover:bg-black px-2 py-1.5 rounded-md transition-all shadow-sm flex items-center justify-center"
        >
          Gerar Post
        </button>
        <button 
          onClick={onDelete}
          className="w-full text-center text-[10px] font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-100 px-2 py-1.5 rounded-md transition-all shadow-sm flex items-center justify-center"
        >
          Remover
        </button>
      </div>
    </div>
  );
}
