"use client";

import React, { useState, useEffect } from "react";
import { db } from "@/lib/firebase/firebaseConfig";
import { collection, getDocs, query } from "firebase/firestore";
import { 
  Users, 
  Plus, 
  Shield,
  X
} from "lucide-react";
import { NotificationModal, NotificationType } from "@/components/StyleTheme-UI/Layout-UI/NotificationModal";
import { adminService } from "@/services/adminService";

interface Collaborator {
  id: string;
  nome: string;
  email: string;
  squad_name: string;
  role: string;
  access_level: string;
  status_user: string;
  periodo_ativo: string;
  createdAt?: string;
}

export default function CollaboratorPage() {
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [squads, setSquads] = useState<{id: string, name: string}[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Notification Modal State
  const [notification, setNotification] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: NotificationType;
  }>({
    isOpen: false,
    title: "",
    message: "",
    type: "success"
  });

  const showNotification = (title: string, message: string, type: NotificationType = "success") => {
    setNotification({ isOpen: true, title, message, type });
  };

  // Formulário de novo colaborador
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    squad_name: "",
    role: "designer",
    access_level: "collaborator",
    periodo_ativo: "90D",
    status_user: "ativo"
  });

  const fetchCollaborators = async () => {
    try {
      setLoading(true);
      
      // Fetch Squads
      const squadsSnap = await getDocs(collection(db, "squads"));
      const squadsData = squadsSnap.docs.map(doc => ({ id: doc.id, name: doc.data().name }));
      setSquads(squadsData);

      const q = query(collection(db, "users"));
      const querySnapshot = await getDocs(q);
      
      const data: Collaborator[] = [];
      querySnapshot.forEach((doc) => {
        const item = doc.data();
        if (item.access_level) { // Filtra apenas contas que tem acesso de equipe
          data.push({
            id: doc.id,
            nome: item.name || item.nome || "Sem Nome",
            email: item.email || doc.id,
            squad_name: item.squad_name || "-",
            role: item.role || "-",
            access_level: item.access_level || "collaborator",
            status_user: item.status_user || "ativo",
            periodo_ativo: item.periodo_ativo || "-",
            createdAt: item.createdAt?.toDate?.()?.toISOString() || null
          });
        }
      });
      setCollaborators(data);
    } catch (error) {
      console.error("Erro ao buscar colaboradores:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollaborators();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const emailKey = formData.email.toLowerCase().trim();
      
      // 1. Send invite via Cloud Functions (which also handles Firestore)
      const nameParts = formData.nome.trim().split(" ");
      const firstName = nameParts[0];
      const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "";

      const result = await adminService.sendCollaboratorInvite({
        email: emailKey,
        firstName,
        lastName,
        squad: formData.squad_name,
        role: formData.role,
        accessLevel: formData.access_level,
        periodoAtivo: formData.periodo_ativo
      });

      if (result) {
        showNotification(
          "Acesso Liberado!", 
          `O colaborador ${formData.nome} foi cadastrado e um convite foi enviado para ${emailKey}.`,
          "success"
        );
        setIsModalOpen(false);
        setFormData({
          nome: "", email: "", squad_name: "", role: "designer", access_level: "collaborator", periodo_ativo: "90D", status_user: "ativo"
        });
        fetchCollaborators();
      }
    } catch (error: any) {
      console.error("Erro ao salvar:", error);
      showNotification(
        "Erro no Cadastro",
        error.message || "Não foi possível cadastrar o colaborador ou enviar o convite.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 md:space-y-8 pb-12 animate-fade-in p-2 md:p-6 text-white relative z-10 w-full font-sans">
      
      {/* 1. Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-transparent p-2 md:p-4">
        <div className="text-left">
          <h1 className="text-2xl md:text-4xl font-semibold font-title text-white drop-shadow-md">
            Central Colaboradores 
          </h1>
          <p className="text-gray-400 font-sans font-normal mt-2 text-sm md:text-base drop-shadow-md">
            Adicione e gerencie os membros da operação. Controle squad, funções e níveis de acesso.
          </p>
        </div>
        
        {/* Actions no Header */}
        <div className="flex gap-3 items-center justify-end">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-6 py-3 bg-brand-red-dark text-white font-bold rounded-md hover:opacity-90 transition-all shadow-[0_0_15px_rgba(97,18,8,0.5)] active:scale-95"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Novo Colaborador</span>
          </button>
        </div>
      </div>

      {/* Tabela de Colaboradores */}
      <div className="card-dark-glass rounded-3xl border border-white/5 overflow-hidden shadow-xl">
        <div className="p-4 md:p-8 border-b border-white/10 flex justify-between items-center bg-transparent">
            <h3 className="font-bold font-title text-white flex items-center gap-3">
              <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/5 shadow-[2px_2px_5px_#0a0a0a,-2px_-2px_5px_#222222]">
                <Shield className="w-5 h-5 text-brand-red-dark" />
              </div>
              Diretório de Acessos
            </h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-[10px] md:text-xs text-gray-400 uppercase bg-white/5 border-b border-white/10 tracking-wider">
              <tr>
                <th className="px-4 py-3 md:px-8 md:py-6 font-bold">Colaborador</th>
                <th className="px-4 py-3 md:px-8 md:py-6 font-bold">Squad</th>
                <th className="px-4 py-3 md:px-8 md:py-6 font-bold">Role</th>
                <th className="px-4 py-3 md:px-8 md:py-6 font-bold">Nível de Acesso</th>
                <th className="px-4 py-3 md:px-8 md:py-6 font-bold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                 <tr>
                    <td colSpan={5} className="px-4 py-10 md:px-8 text-center text-gray-400 font-medium">Carregando equipe...</td>
                 </tr>
              ) : collaborators.length === 0 ? (
                 <tr>
                    <td colSpan={5} className="px-4 py-10 md:px-8 text-center text-gray-400 font-medium">Nenhum colaborador encontrado.</td>
                 </tr>
              ) : (
                collaborators.map((user) => (
                  <tr key={user.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-4 py-3 md:px-8 md:py-5">
                      <div className="text-white font-bold text-sm md:text-base group-hover:text-brand-red-dark transition-colors">{user.nome}</div>
                      <div className="text-[10px] md:text-xs text-gray-400 font-medium">{user.email}</div>
                    </td>
                    <td className="px-4 py-3 md:px-8 md:py-5">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] md:text-xs font-bold bg-brand-red-dark/10 text-brand-red-dark border border-brand-red-dark/20 uppercase tracking-wide">
                        {user.squad_name}
                      </span>
                    </td>
                    <td className="px-4 py-3 md:px-8 md:py-5 text-gray-300 font-medium capitalize text-xs md:text-sm">{user.role.replace('_', ' ')}</td>
                    <td className="px-4 py-3 md:px-8 md:py-5">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] md:text-xs font-bold uppercase tracking-wide border ${
                        user.access_level === 'adm_master' || user.access_level === 'squad_adm' 
                        ? 'bg-brand-red-dark/20 text-brand-red-dark border-brand-red-dark/30 shadow-[0_0_10px_rgba(97,18,8,0.2)]' 
                        : 'bg-white/5 text-gray-400 border-white/10'
                      }`}>
                        {user.access_level}
                      </span>
                    </td>
                    <td className="px-4 py-3 md:px-8 md:py-5">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[9px] md:text-[10px] font-bold uppercase tracking-wider border ${
                        user.status_user === 'ativo' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-white/5 text-gray-400 border-white/10'
                      }`}>
                        {user.status_user}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Novo Colaborador */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-300">
          <div className="card-dark-glass rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-300 border border-white/10">
            <div className="flex justify-between items-center p-6 md:p-8 border-b border-white/10 bg-[#0a0a0a]/50 relative">
              <div className="relative z-10">
                <h3 className="font-bold text-xl md:text-2xl text-white tracking-tight">Cadastrar Colaborador</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="relative z-10 p-2 text-gray-400 hover:text-brand-red-dark hover:bg-brand-red-dark/10 rounded-md transition-all">
                <X className="w-5 h-5 md:w-6 md:h-6" />
              </button>
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-red-dark/10 blur-3xl rounded-full"></div>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-4 md:space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Nome Completo</label>
                  <input required type="text" value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark outline-none transition-all card-dark-glass text-white placeholder-gray-600" placeholder="Ex: João Silva" />
                </div>

                <div>
                  <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">E-mail Corporativo</label>
                  <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark outline-none transition-all card-dark-glass text-white placeholder-gray-600" placeholder="seuemail@v4company.com" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Nome do Squad</label>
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Cargo (Role)</label>
                  <select 
                    value={formData.role} 
                    onChange={e => {
                      const newRole = e.target.value;
                      let newAccess = formData.access_level;
                      let newSquad = formData.squad_name;
                      
                      // Auto-ajuste de nível de acesso e squad baseado no cargo selecionado
                      if (['master', 'CEO / Socio', 'Developer / TI'].includes(newRole)) {
                        newAccess = 'adm_master';
                        if (newRole === 'Developer / TI') {
                          newSquad = 'Tecnologia';
                        } else {
                          newSquad = 'Diretoria';
                        }
                      } else if (newRole === 'head') {
                        newAccess = 'squad_adm';
                      } else {
                        newAccess = 'collaborator';
                      }
                      
                      setFormData({
                        ...formData,
                        role: newRole,
                        access_level: newAccess,
                        squad_name: newSquad
                      });
                    }} 
                    className="w-full text-sm md:text-base p-3 md:p-4 border border-white/10 rounded-md outline-none card-dark-glass text-white focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark transition-all cursor-pointer [&>option]:bg-[#151515]"
                  >
                    <option value="designer">Designer</option>
                    <option value="social_media">Social Media</option>
                    <option value="estrategista">Estrategista</option>
                    <option value="account">Account</option>
                    <option value="head">Head Squad</option>
                    <option value="master">Diretoria (Master)</option>
                    <option value="CEO / Socio">CEO / Sócio</option>
                    <option value="Developer / TI">Developer / TI</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Acesso</label>
                  <select value={formData.access_level} onChange={e => setFormData({...formData, access_level: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-white/10 rounded-md outline-none card-dark-glass text-white focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark transition-all cursor-pointer [&>option]:bg-[#151515]">
                    <option value="collaborator">Colaborador Base</option>
                    <option value="squad_adm">Coordenador (Squad)</option>
                    <option value="adm_master">Admin Master</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Período Contratual</label>
                <select value={formData.periodo_ativo} onChange={e => setFormData({...formData, periodo_ativo: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-white/10 rounded-md outline-none card-dark-glass text-white focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark transition-all cursor-pointer [&>option]:bg-[#151515]">
                  <option value="90D">90 Dias</option>
                  <option value="180D">180 Dias</option>
                  <option value="365D">365 Dias (1 Ano)</option>
                </select>
              </div>

              <div className="pt-6 md:pt-8 border-t border-white/10 flex justify-end gap-3 md:gap-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2.5 text-sm md:text-base font-bold text-gray-400 hover:bg-white/5 rounded-md transition-all">
                  Cancelar
                </button>
                <button disabled={saving} type="submit" className="px-6 py-2.5 md:px-10 md:py-3.5 text-sm md:text-base font-bold bg-brand-red-dark text-white rounded-md hover:opacity-90 transition-all shadow-[0_0_15px_rgba(97,18,8,0.5)] disabled:opacity-50 active:scale-95">
                  {saving ? "Salvando..." : "Cadastrar Acesso"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Notification Modal */}
      <NotificationModal 
        isOpen={notification.isOpen}
        onClose={() => setNotification(prev => ({ ...prev, isOpen: false }))}
        title={notification.title}
        message={notification.message}
        type={notification.type}
      />
    </div>
  );
}
