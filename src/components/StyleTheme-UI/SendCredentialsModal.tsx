"use client";

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { db } from '@/lib/firebase/firebaseConfig';
import { doc, setDoc, arrayUnion, serverTimestamp } from 'firebase/firestore';
import { adminService } from '@/services/adminService';
import { Partner, NotificationType } from './Partner-UI/TeamManagementModal';

interface SendCredentialsModalProps {
  partner: Partner;
  onClose: () => void;
  onNotify: (title: string, message: string, type: NotificationType) => void;
  onSuccess: () => void;
}

export function SendCredentialsModal({ partner, onClose, onNotify, onSuccess }: SendCredentialsModalProps) {
  const [loading, setLoading] = useState(false);
  const [periodo, setPeriodo] = useState("vitalicio");
  
  const emailDefault = partner.email_contato && partner.email_contato.includes("@") 
      ? partner.email_contato 
      : (partner.responsavel && partner.responsavel.includes("@") ? partner.responsavel : "");

  const nomeDefault = partner.nome_cliente 
      || (partner.responsavel && !partner.responsavel.includes("@") ? partner.responsavel : partner.nome_empresa);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailDefault) {
      onNotify("Erro", "O parceiro não possui um e-mail válido para envio de credenciais.", "error");
      return;
    }
    
    try {
      setLoading(true);

      // Criar ou atualizar o documento na coleção access-partner
      const accessPartnerRef = doc(db, "access-partner", emailDefault);
      await setDoc(accessPartnerRef, {
        email: emailDefault,
        projects: arrayUnion(partner.id),
        updatedAt: serverTimestamp()
      }, { merge: true });

      await adminService.sendPartnerCredential({
        partnerId: partner.id,
        email: emailDefault,
        name: nomeDefault,
        periodoAtivo: periodo
      });
      onNotify("Credenciais Enviadas", `As credenciais de acesso foram enviadas para ${emailDefault}.`, "success");
      onSuccess();
      onClose();
    } catch (error: any) {
      onNotify("Erro ao Enviar", error.message || "Não foi possível enviar as credenciais.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl md:rounded-3xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200 shadow-2xl">
        <div className="flex justify-between items-center p-5 md:p-6 border-b border-gray-100 bg-gray-50/50">
          <div>
            <h3 className="font-bold text-lg md:text-xl text-gray-900">Enviar Credenciais</h3>
            <p className="text-[10px] md:text-xs text-gray-400 mt-1 uppercase tracking-wider font-bold">Portal do Cliente V4 Studio</p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-red-600 hover:bg-white rounded-xl transition-all">
            <X className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-5 md:p-8 space-y-4 md:space-y-5">
          <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-xl flex items-start gap-3">
            <div className="mt-0.5 w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">i</div>
            <p className="text-[11px] md:text-xs text-blue-800 font-medium leading-relaxed">
              Um e-mail de boas-vindas será enviado para o endereço abaixo contendo a URL de acesso ao portal e uma senha temporária exclusiva.
            </p>
          </div>

          <div>
            <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Nome do Destinatário</label>
            <input type="text" disabled value={nomeDefault} className="w-full text-sm md:text-base p-3 md:p-4 border border-gray-200 rounded-xl bg-gray-50/50 text-gray-400 cursor-not-allowed font-medium" />
          </div>

          <div>
            <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">E-mail de Acesso (Login)</label>
            <input type="text" disabled value={emailDefault} className="w-full text-sm md:text-base p-3 md:p-4 border border-gray-200 rounded-xl bg-gray-50/50 text-gray-400 cursor-not-allowed font-medium" />
          </div>

          <div>
            <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Período de Acesso</label>
            <select value={periodo} onChange={e => setPeriodo(e.target.value)} className="w-full text-sm md:text-base p-3 md:p-4 border border-gray-200 rounded-xl outline-none focus:border-brand-red transition-all cursor-pointer font-medium bg-white">
              <option value="vitalicio">Vitalício (Até Rescisão)</option>
              <option value="90D">90 Dias</option>
              <option value="180D">180 Dias</option>
              <option value="365D">365 Dias (1 Ano)</option>
            </select>
          </div>

          <div className="pt-4 md:pt-6 border-t border-gray-100 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-5 py-2.5 text-sm md:text-base font-bold text-gray-400 hover:bg-gray-100 rounded-xl transition-all">
              Cancelar
            </button>
            <button disabled={loading || !emailDefault} type="submit" className="px-6 py-2.5 md:px-8 md:py-3 text-sm md:text-base font-bold bg-brand-red text-white rounded-xl hover:bg-red-700 transition-all disabled:opacity-50 active:scale-95 shadow-lg shadow-red-100">
              {loading ? "Enviando..." : "Enviar Acesso"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
