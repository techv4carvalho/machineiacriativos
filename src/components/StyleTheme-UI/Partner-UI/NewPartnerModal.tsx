import React from 'react';
import { X } from 'lucide-react';

interface NewPartnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  formData: any;
  setFormData: (data: any) => void;
  handleSubmit: (e: React.FormEvent) => void;
  collaboratorsList: any[];
  squads: any[];
  userProfile: any;
  saving: boolean;
}

export function NewPartnerModal({
  isOpen,
  onClose,
  formData,
  setFormData,
  handleSubmit,
  collaboratorsList,
  squads,
  userProfile,
  saving
}: NewPartnerModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-300">
      <div className="card-dark-glass rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-white/10">
        <div className="flex justify-between items-center p-6 md:p-8 border-b border-white/10 bg-[#0a0a0a]/50 relative">
          <div className="relative z-10">
            <h3 className="font-bold text-xl md:text-2xl text-white tracking-tight">Novo Projeto</h3>
          </div>
          <button onClick={onClose} className="relative z-10 p-2 text-gray-400 hover:text-brand-red-dark hover:bg-brand-red-dark/10 rounded-md transition-all">
            <X className="w-5 h-5 md:w-6 md:h-6" />
          </button>
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-red-dark/10 blur-3xl rounded-full"></div>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-4 md:space-y-6">
          <div>
            <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Nome da Empresa</label>
            <input required type="text" value={formData.nome_empresa} onChange={e => setFormData({...formData, nome_empresa: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark outline-none transition-all card-dark-glass text-white placeholder-gray-600" placeholder="Ex: Nome Negócio" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Nome do Cliente</label>
              <input required type="text" value={formData.nome_cliente} onChange={e => setFormData({...formData, nome_cliente: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark outline-none transition-all card-dark-glass text-white placeholder-gray-600" placeholder="Nome do Cliente (Contato)" />
            </div>
            <div>
              <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Responsável (Equipe V4)</label>
              <select required value={formData.responsavel} onChange={e => setFormData({...formData, responsavel: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-white/10 rounded-md outline-none card-dark-glass text-white focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark transition-all cursor-pointer [&>option]:bg-[#151515]">
                <option value="">Selecione um colaborador</option>
                {collaboratorsList.map(c => (
                  <option key={c.email} value={c.email}>{c.nome} - {c.role} {c.squad_name ? `(${c.squad_name})` : ''}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">E-mail do Cliente</label>
            <input required type="email" value={formData.email_contato} onChange={e => setFormData({...formData, email_contato: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark outline-none transition-all card-dark-glass text-white placeholder-gray-600" placeholder="cliente@email.com" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Plano de Serviço</label>
              <select value={formData.plano} onChange={e => setFormData({...formData, plano: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-white/10 rounded-md outline-none card-dark-glass text-white focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark transition-all cursor-pointer [&>option]:bg-[#151515]">
                <option value="social media">Social Media</option>
                <option value="criativos ads">Criativos / Ads</option>
                <option value="estrategia">Estratégia Completa</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Status</label>
              <select value={formData.status_partner} onChange={e => setFormData({...formData, status_partner: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-white/10 rounded-md outline-none card-dark-glass text-white focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark transition-all cursor-pointer [&>option]:bg-[#151515]">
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
                value={formData.squad_name} 
                onChange={e => setFormData({...formData, squad_name: e.target.value})} 
                className="w-full text-sm md:text-base p-3 md:p-4 border border-white/10 rounded-md outline-none card-dark-glass text-white focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark transition-all cursor-pointer [&>option]:bg-[#151515]"
              >
                <option value="">Selecione um Squad</option>
                {squads.map(squad => (
                  <option key={squad.id} value={squad.name}>{squad.name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="pt-6 md:pt-8 border-t border-white/10 flex justify-end gap-3 md:gap-4">
            <button type="button" onClick={onClose} className="px-6 py-2.5 text-sm md:text-base font-bold text-gray-400 hover:bg-white/5 rounded-md transition-all">
              Cancelar
            </button>
            <button disabled={saving} type="submit" className="px-6 py-2.5 md:px-10 md:py-3.5 text-sm md:text-base font-bold bg-brand-red-dark text-white rounded-md hover:opacity-90 transition-all shadow-[0_0_15px_rgba(97,18,8,0.5)] disabled:opacity-50 active:scale-95">
              {saving ? "Salvando..." : "Criar Parceiro"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
