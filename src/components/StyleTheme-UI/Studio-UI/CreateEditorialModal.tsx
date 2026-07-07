
'use client';

import React, { useState } from 'react';
import { X, Plus, Loader2 } from 'lucide-react';
import { studioService } from '@/services/studioService';
import { useRouter } from 'next/navigation';

interface CreateEditorialDialogProps {
  isOpen: boolean;
  onClose: () => void;
  partnerId: string;
  onSuccess?: (id: string) => void;
}

export function CreateEditorialDialog({ isOpen, onClose, partnerId, onSuccess }: CreateEditorialDialogProps) {
  const router = useRouter();
  const [newEdName, setNewEdName] = useState('');
  const [newEdObjetivo, setNewEdObjetivo] = useState('');
  const [newEdQnt, setNewEdQnt] = useState<number>(3);
  const [creating, setCreating] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerId || !newEdName.trim() || !newEdObjetivo.trim() || newEdQnt < 1) return;
    
    setCreating(true);
    try {
      const id = await studioService.createEditorial(partnerId, {
        name: newEdName,
        objetivo_feed: newEdObjetivo,
        qnt_post: newEdQnt
      });
      setNewEdName('');
      setNewEdObjetivo('');
      setNewEdQnt(3);
      onClose();
      if (onSuccess) {
        onSuccess(id);
      } else {
        router.push(`/dashboard/editorial/${id}?partnerId=${partnerId}`);
      }
    } catch (error) {
      console.error('Erro ao criar editorial:', error);
      alert('Erro ao criar editorial.');
    } finally {
      setCreating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
      <div className="bg-[#161616] rounded-3xl shadow-2xl w-full max-w-md relative animate-scale-in z-10 border border-white/10 overflow-hidden">
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
          <h3 className="text-lg font-title font-medium uppercase text-white flex items-center gap-2 font-title">
            <Plus className="w-5 h-5 text-brand-red animate-pulse" />
            Editorial Planner
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wide">Nome Campanha</label>
            <input
              type="text"
              value={newEdName}
              onChange={(e) => setNewEdName(e.target.value)}
              placeholder="Ex: Lançamento de Inverno"
              className="w-full p-3 bg-black/50 border border-white/10 rounded-md focus:bg-black focus:ring-0 focus:ring-brand-red focus:border-brand-red outline-none text-sm font-medium text-white placeholder-gray-600 transition-all"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wide">Objetivo (Etapa do Funil)</label>
            <select
              value={newEdObjetivo}
              onChange={(e) => setNewEdObjetivo(e.target.value)}
              className="w-full p-3 bg-black/50 border border-white/10 rounded-md focus:bg-black focus:ring-0 focus:ring-brand-red focus:border-brand-red outline-none text-sm font-medium text-white cursor-pointer transition-all appearance-none"
              required
            >
              <option value="" disabled className="bg-[#161616]">Selecione a Etapa</option>
              <option value="Reconhecimento" className="bg-[#161616]">Reconhecimento</option>
              <option value="Engajamento" className="bg-[#161616]">Engajamento</option>
              <option value="Autoridade" className="bg-[#161616]">Autoridade</option>
              <option value="Captação" className="bg-[#161616]">Captação</option>
              <option value="Gerar Conversão" className="bg-[#161616]">Gerar Conversão</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wide">Grade de Postagens</label>
            <select
              value={newEdQnt}
              onChange={(e) => setNewEdQnt(Number(e.target.value))}
              className="w-full p-3 bg-black/50 border border-white/10 rounded-md focus:bg-black focus:ring-0 focus:ring-brand-red focus:border-brand-red outline-none text-sm font-medium text-white cursor-pointer transition-all appearance-none"
              required
            >
              <option value={3} className="bg-[#161616]">3 Posts (Funil Curto)</option>
              <option value={6} className="bg-[#161616]">6 Posts (Funil Médio)</option>
              <option value={9} className="bg-[#161616]">9 Posts (Funil Longo)</option>
            </select>
          </div>

          <div className="pt-4 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 text-sm font-sans text-gray-300 bg-white/5 hover:bg-white/10 border border-white/10 rounded-md hover:bg-white/10 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={creating}
              className="flex-1 px-4 py-3 text-sm font-sans text-white bg-brand-red/50 hover:bg-brand-red rounded-md hover:brightness-110 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Criar Planner'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
