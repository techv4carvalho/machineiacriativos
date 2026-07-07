'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  AuthErrorCodes 
} from "firebase/auth";
import { auth, db } from "@/lib/firebase/firebaseConfig";
import { doc, setDoc } from "firebase/firestore";
import { Button } from '@/components/ui-base/Button';
import { Input } from '@/components/ui-base/Input';
import { AdminRegisterVariant } from '@/components/auth/AdminRegisterVariant';
import { Mail, Lock, User as UserIcon, Eye, EyeOff } from 'lucide-react';
import { event, generateEventId } from '@/lib/gtm';
import { adminService } from "@/services/adminService";

const RegisterMasterPage: React.FC = () => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [cargo, setCargo] = useState('CEO / SOCIO');
  const [masterToken, setMasterToken] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (password !== confirmPassword) {
      setError("As senhas não coincidem.");
      setLoading(false);
      return;
    }

    if (masterToken !== 'V4CARVALHO@ADM-MASTER-2026#') {
      setError("Chave Mestra inválida. Acesso negado.");
      setLoading(false);
      return;
    }

    try {
      // 1. Tentar criar usuário no Firebase Auth
      let user;
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        user = userCredential.user;
        
        event({
          eventName: 'generate_lead',
          eventId: generateEventId(),
          userData: {
            email: email,
            externalId: user.uid
          },
          data: {
            method: 'email',
          },
        });
      } catch (authErr: any) {
        // Se a conta já existe, fazemos login para "Upar" o acesso dela para Master
        if (authErr.code === AuthErrorCodes.EMAIL_EXISTS) {
          try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            user = userCredential.user;
          } catch (loginErr: any) {
            setError("E-mail já cadastrado, mas a senha informada está incorreta para atualizá-lo.");
            setLoading(false);
            return;
          }
        } else {
          throw authErr; // Repassa outros erros (ex: senha fraca) para o catch principal
        }
      }

      if (!user) throw new Error("Falha na autenticação do usuário.");

      // 2. Salvar/Atualizar Dados do Master via Cloud Function (Permissão Admin)
      try {
        await adminService.registerMasterAdmin({
          email: email.toLowerCase(),
          firstName,
          lastName,
          cargo,
          masterToken
        });
      } catch (err) {
        console.error("Erro ao registrar perfil Master via Function:", err);
        throw new Error("Falha ao configurar as permissões administrativas. Entre em contato com o suporte.");
      }
      
      router.push('/admin/dashboard');
    } catch (err: any) {
      console.error("Erro no cadastro/upgrade:", err);
      if (err.code === AuthErrorCodes.WEAK_PASSWORD) {
        setError("A senha deve ter pelo menos 6 caracteres.");
      } else {
        setError("Ocorreu um erro ao criar/atualizar a conta. Tente novamente.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <title>Cadastro Admin | V4 Studio</title>
      <AdminRegisterVariant 
        firstName={firstName} setFirstName={setFirstName}
        lastName={lastName} setLastName={setLastName}
        email={email} setEmail={setEmail}
        cargo={cargo} setCargo={setCargo}
        masterToken={masterToken} setMasterToken={setMasterToken}
        password={password} setPassword={setPassword}
        confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword}
        showPassword={showPassword} setShowPassword={setShowPassword}
        showConfirmPassword={showConfirmPassword} setShowConfirmPassword={setShowConfirmPassword}
        error={error} loading={loading} onSubmit={handleRegister}
      />
    </>
  );
};

export default RegisterMasterPage;
