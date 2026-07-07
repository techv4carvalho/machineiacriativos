'use client';

import React from 'react';
import Link from 'next/link';
import { Mail, Lock, Layout, BarChart3, Users, ChevronRight } from "lucide-react"; 
import { Button } from '@/components/ui-base/Button';
import { Input } from '@/components/ui-base/Input';

interface LoginVariantProps {
  email: string;
  setEmail: (email: string) => void;
  password: string;
  setPassword: (password: string) => void;
  error: string | null;
  onSubmit: (e: React.FormEvent) => void;
  onForgotPassword: () => void;
}

export const LoginVariantA: React.FC<LoginVariantProps> = ({
  email, setEmail, password, setPassword, error, onSubmit, onForgotPassword
}) => {
  return (
    <div className="flex min-h-screen w-full bg-surface overflow-hidden">
      {/* Left Side: App Style / Visual */}
      <div className="hidden lg:flex w-1/2 relative bg-brand-black items-center justify-center p-12 overflow-hidden">
        {/* Background Image with Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-40 scale-105"
          style={{ backgroundImage: 'url("/v4_studio_login_bg_1778693856786.png")' }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-red/40 to-brand-black/90 mix-blend-multiply" />
        
        {/* Animated Shapes */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-brand-red/20 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-brand-red/10 rounded-full blur-[100px] animate-pulse delay-700" />

        {/* Content Overlay */}
        <div className="relative z-10 w-full max-w-lg space-y-8">
          <div className="space-y-4">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white/80 text-xs font-medium backdrop-blur-md">
              <span className="flex h-2 w-2 rounded-full bg-brand-red mr-2 animate-pulse" />
              Software de Gestão Criativa
            </div>
            <h2 className="text-5xl font-title font-bold text-white leading-tight">
              A revolução no seu <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-red-400">
                workflow criativo.
              </span>
            </h2>
            <p className="text-xl text-gray-400 font-sans leading-relaxed">
              Gestão de social media, design e inteligência artificial em uma única plataforma premium.
            </p>
          </div>

          {/* App Feature Cards Mockup */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl space-y-3 transform hover:translate-y-[-4px] transition-transform duration-300">
              <div className="w-10 h-10 rounded-lg bg-brand-red/20 flex items-center justify-center text-white">
                <Layout className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Post Builder</h3>
                <p className="text-xs text-gray-400">Crie artes em segundos.</p>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl space-y-3 transform hover:translate-y-[-4px] transition-transform duration-300 delay-75">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Analytics Pro</h3>
                <p className="text-xs text-gray-400">Métricas em tempo real.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-page-bg">
        <div className="w-full max-w-md space-y-10 animate-fade-in">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-brand-red rounded-xl flex items-center justify-center text-white shadow-glow-primary">
                <Users className="w-6 h-6" />
              </div>
              <span className="text-lg font-title font-bold text-brand-black">V4 Studio</span>
            </div>
            <div className="space-y-1">
              <h1 className="text-4xl font-title font-bold text-gray-900 tracking-tight">Bem-vindo</h1>
              <p className="text-gray-400 font-sans">Acesse sua conta para continuar criando.</p>
            </div>
          </div>

          {error && (
            <div className="p-4 rounded-xl text-sm bg-red-50 text-red-600 border border-red-100 flex items-center gap-3 animate-shake">
              <div className="w-1.5 h-1.5 rounded-full bg-red-600" />
              {error}
            </div>
          )}

          <form className="space-y-6" onSubmit={onSubmit}>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 ml-1" htmlFor="email">E-mail Corporativo</label>
                <Input 
                  id="email" type="email" placeholder="nome@v4company.com" Icon={Mail} required 
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  className="!h-14 !rounded-xl !bg-white border-gray-200 focus:border-brand-red transition-all"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between ml-1">
                  <label className="text-sm font-semibold text-gray-700" htmlFor="password">Senha</label>
                  <button type="button" onClick={onForgotPassword} className="text-xs font-medium text-brand-red hover:underline">
                    Esqueceu a senha?
                  </button>
                </div>
                <Input 
                  id="password" type="password" placeholder="••••••••" Icon={Lock} required 
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  className="!h-14 !rounded-xl !bg-white border-gray-200 focus:border-brand-red transition-all"
                />
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full !h-14 !text-lg !rounded-xl !bg-brand-gradient hover:shadow-xl hover:shadow-brand-red/20 text-white transition-all transform hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2" 
              variant="primary"
            >
              Entrar no Studio
              <ChevronRight className="w-5 h-5" />
            </Button>
          </form>

          <div className="text-center text-sm text-gray-400">
            Não tem uma conta?{' '}
            <Link href="/register" className="text-brand-red hover:text-white font-bold transition-colors">
              Solicite acesso agora
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
