'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  signInWithEmailAndPassword,
  AuthErrorCodes
} from "firebase/auth";
import { auth } from "@/lib/firebase/firebaseConfig";
import { Mail, Shield, Lock } from "lucide-react"; 
import { AdminLoginVariant } from '@/components/auth/AdminLoginVariant';
import { ResetAuthModal } from '@/components/auth/ResetAuthModal';

const AdminLoginPage: React.FC = () => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const handleEmailPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Rota de Redirecionamento Isolada para a Dashboard Admin
      router.push('/admin/dashboard');
    } catch (err: any) {
      if (err.code === AuthErrorCodes.INVALID_PASSWORD || err.code === AuthErrorCodes.USER_DELETED) {
        setError("Email ou senha inválidos.");
      } else {
        setError("Ocorreu um erro ao fazer login. Tente novamente mais tarde.");
      }
      console.error("Erro no login Admin:", err);
    }
  };

  return (
    <>
      <title>Login Master | V4 Studio</title>
      
      <AdminLoginVariant 
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        error={error}
        onSubmit={handleEmailPasswordSubmit}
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

export default AdminLoginPage;
