"use client";

import React, { useState, useEffect } from "react";
import { db } from "@/lib/firebase/firebaseConfig";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useAuth } from "@/providers/auth-provider";
import { ChangePasswordModal } from "@/components/auth/ChangePasswordModal";
import { NotificationModal, NotificationType } from "@/components/StyleTheme-UI/Layout-UI/NotificationModal";
import { TitleModal } from "@/components/StyleTheme-UI/Layout-UI/TitleModal";
import { ThemeSelector } from "@/components/StyleTheme-UI/Layout-UI/ThemeSelector";

// Novos componentes Profile-UI
import { ProfileStatusCard } from "@/components/StyleTheme-UI/Profile-UI/ProfileStatusCard";
import { ProfileSecurityCard } from "@/components/StyleTheme-UI/Profile-UI/ProfileSecurityCard";
import { ProfileForm } from "@/components/StyleTheme-UI/Profile-UI/ProfileForm";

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
        role: formData.cargo
      };
      
      await updateDoc(docRef, payload);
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

  if (loading) return <div className="p-10 text-gray-400">Carregando ficha...</div>;

  return (
    <>
      <TitleModal title="Perfil Usuário" />
      <div className="space-y-4 md:space-y-6 pb-12 pt-6 md:pt-8 px-4 md:px-8 animate-fade-in w-full">

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-6">
          
          {/* Lado Esquerdo - Status e Info */}
          <div className="space-y-4 md:space-y-6">
            <ProfileStatusCard 
              firstName={formData.firstName}
              lastName={formData.lastName}
              email={currentUserEmail}
              accessLevel={userProfile?.access_level || 'collaborator'}
              statusUser={userProfile?.status_user || 'ativo'}
            />

            <ProfileSecurityCard 
              onOpenPasswordModal={() => setIsChangePasswordModalOpen(true)}
            />
            
            <ThemeSelector 
              onThemeChange={(theme) => {
                showNotification("Tema Atualizado", `O tema da sua conta foi alterado para ${theme === 'dark' ? 'Escuro' : 'Claro'}.`, "success");
              }}
            />
          </div>

          {/* Lado Direito - Form de Edição */}
          <ProfileForm 
            formData={formData}
            setFormData={setFormData}
            onSubmit={handleSave}
            saving={saving}
          />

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
    </>
  );
}

