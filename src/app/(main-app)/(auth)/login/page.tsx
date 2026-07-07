'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  signInWithEmailAndPassword,
  AuthErrorCodes
} from "firebase/auth";
import { auth } from "@/lib/firebase/firebaseConfig";
import { ResetAuthModal } from '@/components/auth/ResetAuthModal';
import { PremiumLoginView } from '@/components/StyleTheme-UI/Layout-UI/LoginTheme';

const LoginPage: React.FC = () => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleEmailPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push('/dashboard');
    } catch (err: any) {
      if (err.code === AuthErrorCodes.INVALID_PASSWORD || err.code === AuthErrorCodes.USER_DELETED) {
        setError("Email ou senha inválidos.");
      } else {
        setError("Ocorreu um erro ao fazer login. Tente novamente mais tarde.");
      }
      console.error("Erro no login com Email/Senha:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <title>Login | V4 Studio</title>
      
      <PremiumLoginView 
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        error={error}
        onSubmit={handleEmailPasswordSubmit}
        onForgotPassword={() => setIsResetModalOpen(true)}
        isLoading={isLoading}
      />
      
      <ResetAuthModal 
        isOpen={isResetModalOpen} 
        onClose={() => setIsResetModalOpen(false)} 
        defaultEmail={email}
      />
    </>
  );
};

export default LoginPage;
