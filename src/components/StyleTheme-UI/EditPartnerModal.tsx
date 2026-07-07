import React from 'react';
import { X } from 'lucide-react';

interface EditPartnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  editFormData: any;
  setEditFormData: (data: any) => void;
  handleEditSubmit: (e: React.FormEvent) => void;
  collaboratorsList: any[];
  squads: any[];
  userProfile: any;
  savingEdit: boolean;
}

export function EditPartnerModal({
  isOpen,
  onClose,
  editFormData,
  setEditFormData,
  handleEditSubmit,
  collaboratorsList,
  squads,
  userProfile,
  savingEdit
}: EditPartnerModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl md:rounded-3xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-6 md:p-8 border-b border-gray-100 bg-gray-50/50">
          <h3 className="font-bold text-lg md:text-xl text-gray-900">Ficha do Parceiro</h3>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-red-600 hover:bg-gray-50 rounded-xl transition-all">
            <X className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>
        
        <form onSubmit={handleEditSubmit} className="p-6 md:p-8 space-y-4 md:space-y-6">
          <div>
            <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Nome da Empresa</label>
            <input required type="text" value={editFormData.nome_empresa} onChange={e => setEditFormData({...editFormData, nome_empresa: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-gray-200 rounded-xl focus:ring-4 focus:ring-brand-red/5 focus:border-brand-red outline-none transition-all bg-gray-50/50" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Nome do Cliente</label>
              <input required type="text" value={editFormData.nome_cliente} onChange={e => setEditFormData({...editFormData, nome_cliente: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-gray-200 rounded-xl focus:ring-4 focus:ring-brand-red/5 focus:border-brand-red outline-none transition-all bg-gray-50/50" />
            </div>
            <div>
              <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Responsável (Equipe V4)</label>
              <select required value={editFormData.responsavel} onChange={e => setEditFormData({...editFormData, responsavel: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-gray-200 rounded-xl focus:ring-4 focus:ring-brand-red/5 focus:border-brand-red outline-none transition-all bg-gray-50/50 cursor-pointer">
                <option value="">Selecione um colaborador</option>
                {collaboratorsList.map(c => (
                  <option key={c.email} value={c.email}>{c.nome} - {c.role} {c.squad_name ? `(${c.squad_name})` : ''}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">E-mail do Cliente</label>
            <input required type="email" value={editFormData.email_contato} onChange={e => setEditFormData({...editFormData, email_contato: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-gray-200 rounded-xl focus:ring-4 focus:ring-brand-red/5 focus:border-brand-red outline-none transition-all bg-gray-50/50" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Plano de Serviço</label>
              <select value={editFormData.plano} onChange={e => setEditFormData({...editFormData, plano: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-gray-200 rounded-xl outline-none bg-gray-50/50 focus:border-brand-red transition-all cursor-pointer">
                <option value="social media">Social Media</option>
                <option value="criativos ads">Criativos / Ads</option>
                <option value="estrategia">Estratégia Completa</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Status</label>
              <select value={editFormData.status_partner} onChange={e => setEditFormData({...editFormData, status_partner: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-gray-200 rounded-xl outline-none bg-gray-50/50 focus:border-brand-red transition-all cursor-pointer">
                <option value="ativo">Ativo</option>
                <option value="inativo">Inativo</option>
                <option value="encerrado">Encerrado</option>
              </select>
            </div>
          </div>

          {userProfile?.access_level === 'adm_master' && (
            <div>
              <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Squad Responsável</label>
              <select 
                required 
                value={editFormData.squad_name} 
                onChange={e => setEditFormData({...editFormData, squad_name: e.target.value})} 
                className="w-full text-sm md:text-base p-3 md:p-4 border border-gray-200 rounded-xl outline-none bg-gray-50/50 focus:border-brand-red transition-all cursor-pointer"
              >
                <option value="">Selecione um Squad</option>
                {squads.map(squad => (
                  <option key={squad.id} value={squad.name}>{squad.name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="pt-6 border-t border-gray-100 flex justify-end gap-4">
            <button type="button" onClick={onClose} className="px-6 py-2.5 text-sm font-bold text-gray-400 hover:bg-gray-100 rounded-xl transition-all">
              Cancelar
            </button>
            <button disabled={savingEdit} type="submit" className="px-10 py-3 text-sm font-bold bg-brand-red text-white rounded-xl hover:bg-red-700 transition-all disabled:opacity-50 active:scale-95">
              {savingEdit ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
