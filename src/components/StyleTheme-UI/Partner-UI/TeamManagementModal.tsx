"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Users, X } from 'lucide-react';
import { useAuth } from '@/providers/auth-provider';
import { studioService } from '@/services/studioService';
import { db } from '@/lib/firebase/firebaseConfig';
import { collection, getDocs, query } from 'firebase/firestore';

export interface Partner {
  id: string;
  nome_empresa: string;
  nome_cliente?: string;
  responsavel: string;
  email_contato: string;
  plano: string;
  status_partner: string;
  squad_name: string;
  assigned_to: string[];
  credentials_sent?: boolean;
  createdAt?: any;
}

export type NotificationType = "success" | "error" | "info" | "warning";

interface TeamManagementModalProps {
  partner: Partner;
  onClose: () => void;
  onNotify: (title: string, message: string, type: NotificationType) => void;
}

export function TeamManagementModal({ partner, onClose, onNotify }: TeamManagementModalProps) {
  const { user, userProfile } = useAuth();
  const [members, setMembers] = useState<any[]>([]);
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [availableCollaborators, setAvailableCollaborators] = useState<any[]>([]);
  const [collabLoading, setCollabLoading] = useState(false);

  const loadMembers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await studioService.getPartnerMembers(partner.id);
      setMembers(data);
    } catch (error) {
      console.error("Erro ao carregar membros:", error);
    } finally {
      setLoading(false);
    }
  }, [partner.id]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  useEffect(() => {
    const loadCollaborators = async () => {
      try {
        setCollabLoading(true);
        const q = query(collection(db, "users"));
        const snap = await getDocs(q);
        const list = snap.docs
          .map(doc => {
            const data = doc.data();
            return {
              email: doc.id.toLowerCase(),
              nome: data.name || data.nome || data.name_user || "Sem Nome",
              squad_name: data.squad_name || "",
              role: data.cargo || data.role || "Colaborador",
              access_level: data.access_level,
              plan: data.plan
            };
          })
          .filter(u => {
            const isClient = u.access_level === 'client_user' || u.plan === 'user';
            if (isClient) return false;
            
            const squadUpper = (u.squad_name || "").toUpperCase();
            if (squadUpper === "MALVATECH" || squadUpper === "DIRETORIA") return false;

            const isMaster = userProfile?.access_level === 'adm_master';
            const isSquadAdm = userProfile?.access_level === 'squad_adm';

            if (isMaster) {
              return true;
            } else if (isSquadAdm) {
              return u.squad_name === userProfile?.squad_name;
            } else {
              return u.email === user?.email?.toLowerCase();
            }
          });
        setAvailableCollaborators(list);
      } catch (error) {
        console.error("Erro ao buscar colaboradores:", error);
      } finally {
        setCollabLoading(false);
      }
    };
    loadCollaborators();
  }, [user?.email, userProfile?.access_level, userProfile?.squad_name]);

  const filteredAvailable = availableCollaborators.filter(
    collab => !members.some(member => member.email.toLowerCase() === collab.email.toLowerCase())
  );

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberEmail.trim()) return;

    try {
      setAdding(true);
      await studioService.addPartnerMember(partner.id, newMemberEmail.trim());
      onNotify("Membro Adicionado", `${newMemberEmail} agora tem acesso a este parceiro.`, "success");
      setNewMemberEmail("");
      loadMembers();
    } catch (error: any) {
      onNotify("Erro", error.message || "Não foi possível adicionar o membro.", "error");
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveMember = async (memberEmail: string) => {
    try {
      await studioService.removePartnerMember(partner.id, memberEmail);
      onNotify("Membro Removido", `O acesso de ${memberEmail} foi revogado.`, "success");
      loadMembers();
    } catch (error: any) {
      onNotify("Erro", error.message || "Não foi possível remover o membro.", "error");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-300">
      <div className="card-dark-glass rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-300 border border-white/10 relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-red-dark/10 blur-3xl rounded-full"></div>
        <div className="bg-[#0a0a0a]/50 p-6 text-white flex justify-between items-center border-b border-white/10 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center border border-white/10 shadow-[2px_2px_5px_#0a0a0a,-2px_-2px_5px_#222222]">
              <Users className="w-4 h-4 text-brand-red-dark" />
            </div>
            <div>
              <h3 className="font-bold text-sm md:text-base">Equipe: {partner.nome_empresa}</h3>
              <p className="text-[10px] text-gray-400">Gerencie quem pode acessar este cliente</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-brand-red-dark hover:bg-brand-red-dark/10 rounded-md transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 relative z-10">
          <form onSubmit={handleAddMember} className="flex gap-2">
            <select 
              required
              value={newMemberEmail}
              onChange={e => setNewMemberEmail(e.target.value)}
              className="flex-1 text-xs p-3 border border-white/10 rounded-md outline-none card-dark-glass text-white focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark transition-all cursor-pointer [&>option]:bg-[#151515]"
              disabled={collabLoading}
            >
              <option value="">{collabLoading ? "Carregando colaboradores..." : "Selecione um colaborador..."}</option>
              {filteredAvailable.map(collab => (
                <option key={collab.email} value={collab.email}>
                  {collab.nome} ({collab.squad_name || "Sem Squad"})
                </option>
              ))}
            </select>
            <button 
              disabled={adding || !newMemberEmail}
              type="submit"
              className="bg-brand-red-dark text-white px-5 py-3 rounded-md hover:opacity-90 transition-all shadow-[0_0_15px_rgba(97,18,8,0.5)] disabled:opacity-50 font-bold text-xs whitespace-nowrap active:scale-95"
            >
              {adding ? "Adicionando..." : "Adicionar"}
            </button>
          </form>

          <div className="space-y-3">
            <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Membros Atuais</h4>
            <div className="max-h-60 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
              {loading ? (
                <p className="text-center py-4 text-xs text-gray-400 animate-pulse">Carregando time...</p>
              ) : members.length === 0 ? (
                <p className="text-center py-4 text-xs text-gray-300">Nenhum membro adicional.</p>
              ) : (
                members.map((member) => (
                  <div key={member.id} className="flex items-center justify-between p-3 card-dark-glass border border-white/5 rounded-md group hover:border-white/10 transition-all">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-bold text-gray-400 shrink-0 uppercase">
                        {member.email.substring(0, 2)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{member.email}</p>
                        <p className="text-[9px] text-gray-400 font-bold uppercase tracking-tighter">{member.role || 'membro'}</p>
                      </div>
                    </div>
                    {member.role !== 'owner' && (
                      <button 
                         onClick={() => handleRemoveMember(member.email)}
                         className="p-2 text-gray-400 hover:text-brand-red-dark hover:bg-brand-red-dark/10 rounded-md transition-all opacity-0 group-hover:opacity-100"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-white/10 flex justify-center bg-[#0a0a0a]/50 relative z-10">
           <button onClick={onClose} className="text-xs font-bold text-gray-400 hover:text-white transition-all">Fechar Gerenciamento</button>
        </div>
      </div>
    </div>
  );
}
