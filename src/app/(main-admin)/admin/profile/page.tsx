"use client";

import React, { useState, useEffect } from "react";
import { db, auth } from "@/lib/firebase/firebaseConfig";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { sendPasswordResetEmail } from "firebase/auth";
import { useAuth } from "@/providers/auth-provider";
import { 
  UserCircle, 
  Save, 
  ShieldAlert,
  KeyRound
} from "lucide-react";
import { ChangePasswordModal } from "@/components/auth/ChangePasswordModal";
import { NotificationModal, NotificationType } from "@/components/StyleTheme-UI/Layout-UI/NotificationModal";

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);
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

  // Campos editáveis
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    cargo: ""
  });

  const { user } = useAuth();
  const currentUserEmail = user?.email || "";

  useEffect(() => {
    const fetchProfile = async () => {
      if (!currentUserEmail) return;
      try {
        setLoading(true);
        const docRef = doc(db, "users", currentUserEmail.toLowerCase());
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          setUserProfile(data);
          
          // Split nome completo
          const nomes = (data.name || data.nome || "").split(" ");
          const primeiroNome = nomes[0] || "";
          const restoNome = nomes.slice(1).join(" ");

          setFormData({
            firstName: data.firstName || primeiroNome,
            lastName: data.lastName || restoNome,
            cargo: data.cargo || data.role || "collaborator"
          });
        }
      } catch (error) {
        console.error("Erro ao buscar perfil:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [currentUserEmail]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUserEmail) return;
    try {
      setSaving(true);
      const docRef = doc(db, "users", currentUserEmail.toLowerCase());
      const payload = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        name: `${formData.firstName} ${formData.lastName}`.trim(),
        cargo: formData.cargo,
        role: formData.cargo // mantido para compatibilidade com logs antigos
      };
      
      await updateDoc(docRef, payload);
      // Atualizar também na nova coleção caso seja admin
      try {
        const adminDoc = await getDoc(doc(db, "access-admin", currentUserEmail.toLowerCase()));
        if (adminDoc.exists()) {
          await updateDoc(doc(db, "access-admin", currentUserEmail.toLowerCase()), payload);
        }
      } catch (err) {}
      showNotification("Sucesso!", "Perfil atualizado com sucesso!", "success");
    } catch (error: any) {
      console.error("Erro ao salvar:", error);
      showNotification("Erro", error.message || "Erro ao atualizar o perfil.", "error");
    } finally {
      setSaving(false);
    }
  };

  // Helper de Tag Hierárquica
  const getBadge = (accessLevel: string) => {
    if (accessLevel === 'adm_master') return { label: 'MASTER', class: 'bg-brand-red-dark/20 text-brand-red-dark border border-brand-red-dark/30 shadow-[0_0_10px_rgba(97,18,8,0.2)]' };
    if (accessLevel === 'squad_adm' || accessLevel === 'client_user') return { label: 'ADM', class: 'bg-brand-red-dark/20 text-brand-red-dark border border-brand-red-dark/30 shadow-[0_0_10px_rgba(97,18,8,0.2)]' };
    return { label: 'PRO', class: 'bg-blue-500/10 text-blue-400 border border-blue-500/20' };
  };

  if (loading) return <div className="p-10 text-gray-400">Carregando...</div>;

  const badge = getBadge(userProfile?.access_level || 'collaborator');

  return (
    <div className="space-y-6 md:space-y-8 pb-12 animate-fade-in p-2 md:p-6 text-white relative z-10 w-full font-sans">
      
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-transparent p-2 md:p-4">
        <div className="text-left">
          <h1 className="text-2xl md:text-4xl font-semibold font-title text-white drop-shadow-md">
            Meu Perfil
          </h1>
          <p className="text-gray-400 font-sans font-normal mt-2 text-sm md:text-base drop-shadow-md">
            Gerencie suas informações pessoais e credenciais de acesso administrativas. Mantenha seu cargo e dados atualizados.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        
        {/* Lado Esquerdo - Status e Info */}
        <div className="space-y-4 md:space-y-6">
          <div className="card-dark-glass border border-white/5 p-6 md:p-8 flex flex-col items-center text-center rounded-3xl relative overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-red-dark/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

            <div className="w-16 h-16 md:w-24 md:h-24 rounded-2xl bg-brand-red-dark/20 text-brand-red-dark border border-brand-red-dark/30 flex items-center justify-center text-2xl md:text-4xl font-bold shadow-[0_0_15px_rgba(97,18,8,0.5)] mb-4 md:mb-6">
              {formData.firstName.charAt(0) || "U"}
            </div>
            <h2 className="text-base md:text-xl font-bold text-white mb-1">{formData.firstName} {formData.lastName}</h2>
            <p className="text-xs md:text-sm text-gray-400 font-medium mb-4 md:mb-6">{currentUserEmail}</p>
            
            <div className="flex gap-2">
              <span className={`px-2.5 py-1 rounded-md text-[9px] md:text-[10px] font-bold uppercase tracking-wider ${badge.class}`}>
                {badge.label}
              </span>
              <span className={`px-2.5 py-1 rounded-md text-[9px] md:text-[10px] font-bold uppercase tracking-wider border ${
                userProfile?.status_user === 'ativo' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-white/5 text-gray-400 border-white/10'
              }`}>
                {userProfile?.status_user || 'Ativo'}
              </span>
            </div>
          </div>

          <div className="card-dark-glass border border-white/5 p-6 md:p-8 rounded-3xl shadow-xl relative overflow-hidden">
            <h3 className="text-sm md:text-base font-bold text-white mb-3 md:mb-4 flex items-center gap-2">
              <div className="w-8 h-8 bg-white/5 border border-white/5 shadow-[2px_2px_5px_#0a0a0a,-2px_-2px_5px_#222222] rounded-lg flex items-center justify-center">
                <ShieldAlert className="w-4 h-4 text-brand-red-dark" />
              </div>
              Segurança
            </h3>
            <p className="text-[11px] md:text-xs text-gray-400 mb-5 md:mb-6 leading-relaxed font-medium">
              Defina uma nova senha de acesso diretamente para a sua conta.
            </p>
            <button 
              onClick={() => setIsChangePasswordModalOpen(true)}
              type="button" 
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-white/5 border border-white/10 text-white font-bold rounded-md hover:bg-white/10 hover:border-brand-red-dark/30 hover:text-brand-red-dark transition-all active:scale-95"
            >
              <KeyRound className="w-4 h-4" />
              Resetar Senha
            </button>
          </div>
        </div>

        {/* Lado Direito - Form de Edição */}
        <div className="md:col-span-2">
          <form onSubmit={handleSave} className="card-dark-glass border border-white/5 rounded-3xl flex flex-col h-full shadow-xl overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-brand-red-dark/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

            <div className="p-4 md:p-8 border-b border-white/10 bg-transparent relative z-10">
              <h3 className="font-bold text-sm md:text-base text-white">Dados Pessoais</h3>
            </div>
            
            <div className="p-4 md:p-8 space-y-4 md:space-y-6 flex-1 relative z-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                <div>
                  <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Nome</label>
                  <input required type="text" value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark outline-none transition-all bg-[#0a0a0a]/50 text-white placeholder-gray-600" placeholder="Primeiro nome" />
                </div>
                <div>
                  <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Sobrenome</label>
                  <input required type="text" value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark outline-none transition-all bg-[#0a0a0a]/50 text-white placeholder-gray-600" placeholder="Último nome" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Cargo (Role)</label>
                <select value={formData.cargo} onChange={e => setFormData({...formData, cargo: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-white/10 rounded-md outline-none bg-[#0a0a0a]/50 text-white focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark transition-all cursor-pointer [&>option]:bg-[#151515]">
                  <option value="CEO / SOCIO">CEO / SOCIO</option>
                  <option value="Gerente / Líder">Gerente / Líder</option>
                  <option value="Estrategista">Estrategista</option>
                  <option value="Gestor de Tráfego">Gestor de Tráfego</option>
                  <option value="DEVELOPER / TI">DEVELOPER / TI</option>
                  <option value="Designer">Designer</option>
                  <option value="Social Media">Social Media</option>
                </select>
              </div>

            </div>

            <div className="p-4 md:p-8 border-t border-white/10 bg-transparent flex justify-end relative z-10">
              <button disabled={saving} type="submit" className="w-full md:w-auto px-12 py-3.5 bg-brand-red-dark text-white font-bold rounded-md hover:opacity-90 shadow-[0_0_15px_rgba(97,18,8,0.5)] disabled:opacity-50 transition-all active:scale-[0.98] flex items-center justify-center gap-2">
                <Save className="w-4 h-4 md:w-5 md:h-5" />
                {saving ? "Salvando..." : "Salvar Alterações"}
              </button>
            </div>
          </form>
        </div>

      </div>

      <ChangePasswordModal 
        isOpen={isChangePasswordModalOpen}
        onClose={() => setIsChangePasswordModalOpen(false)}
      />
      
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
