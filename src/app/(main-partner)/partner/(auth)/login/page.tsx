'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  signInWithEmailAndPassword,
  AuthErrorCodes
} from "firebase/auth";
import { auth, db } from "@/lib/firebase/firebaseConfig";
import { collection, query, where, getDocs } from "firebase/firestore";
import { PartnerLoginVariant } from '@/components/auth/PartnerLoginVariant';
import { ResetAuthModal } from '@/components/auth/ResetAuthModal';

const PartnerLoginPage: React.FC = () => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // 1. Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Check access-partner
      const { doc, getDoc } = await import("firebase/firestore");
      const accessRef = doc(db, "access-partner", email.toLowerCase());
      const accessSnap = await getDoc(accessRef);

      if (accessSnap.exists() && accessSnap.data().projects?.length > 0) {
        router.push(`/partner/portal/dash`);
        return;
      }

      // 3. Vincular com a coleção = partners (fallback legado)
      const partnersRef = collection(db, "partners");
      const q = query(partnersRef, where("email_contato", "==", email.toLowerCase()));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        router.push(`/partner/portal/dash`);
      } else {
        // Tentar buscar na coleção 'users' caso seja um colaborador vinculado
        const userRef = collection(db, "users");
        const userQuery = query(userRef, where("email", "==", email.toLowerCase()));
        const userSnapshot = await getDocs(userQuery);
        
        if (!userSnapshot.empty) {
          setError("Sua conta não possui um portal de parceiro vinculado.");
          await auth.signOut();
        } else {
          setError("Acesso não autorizado ao portal do parceiro.");
          await auth.signOut();
        }
      }
    } catch (err: any) {
      if (err.code === AuthErrorCodes.INVALID_PASSWORD || err.code === AuthErrorCodes.USER_DELETED) {
        setError("Email ou senha inválidos.");
      } else {
        setError("Ocorreu um erro ao fazer login. Tente novamente.");
      }
      console.error("Erro no login Partner:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <title>Login Partner | V4 Studio</title>
      
      <PartnerLoginVariant 
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        error={error}
        loading={loading}
        onSubmit={handleSubmit}
        onForgotPassword={() => setIsResetModalOpen(true)}
      />
      
      <ResetAuthModal 
        isOpen={isResetModalOpen} 
        onClose={() => setIsResetModalOpen(false)} 
        defaultEmail={email}
      />
    </>
  );
};

export default PartnerLoginPage;
