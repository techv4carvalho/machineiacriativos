'use client';

import React from 'react';
import Link from 'next/link';
import { Mail, Lock, ArrowRight, ShieldCheck, Users2, CheckCircle2, Shield } from "lucide-react"; 
import { Button } from '@/components/ui-base/Button';
import { Input } from '@/components/ui-base/Input';
import Image from 'next/image';

interface LoginVariantProps {
  email: string;
  setEmail: (email: string) => void;
  password: string;
  setPassword: (password: string) => void;
  error: string | null;
  onSubmit: (e: React.FormEvent) => void;
  onForgotPassword: () => void;
}

export const LoginVariantB: React.FC<LoginVariantProps> = ({
  email, setEmail, password, setPassword, error, onSubmit, onForgotPassword
}) => {
  return (
    <div className="flex min-h-screen w-full bg-brand-black overflow-hidden font-sans">
      {/* Left Side: Modern Black Geometric Visual */}
      <div className="hidden lg:flex w-[45%] relative bg-black flex-col justify-between p-20 border-r border-white/5">
        {/* New Geometric Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-60 mix-blend-luminosity"
          style={{ backgroundImage: 'url("/v4_studio_black_geometric_bg.png")' }}
        />
        
        {/* Geometric Overlay Patterns */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(153,11,11,0.15)_0%,transparent_70%)]" />
        <div className="absolute top-0 right-0 w-full h-full bg-[linear-gradient(45deg,rgba(0,0,0,1)_0%,rgba(0,0,0,0)_100%)]" />

        {/* Brand Header */}
        <div className="relative z-10 flex items-center gap-4">
          <Image 
            src="/login-logo.png" 
            alt="V4 Studio" 
            width={160}
            height={40}
            className="h-10 w-auto object-contain brightness-0 invert" 
          />
          <div className="w-px h-6 bg-white/20" />
          <span className="text-[10px] font-bold text-white/40 uppercase tracking-[0.3em]">Acesso Colaborador</span>
        </div>

        {/* Minimal Hero Text */}
        <div className="relative z-10 space-y-10">
          <div className="space-y-4">
            <h2 className="text-7xl font-title font-semibold text-white tracking-tighter leading-[0.9]">
              SOCIAL MEDIA<br />
              <span className="text-brand-red">DESIGN</span><br />
              V4 Studio.
            </h2>
          </div>
          <div className="w-24 h-px bg-brand-red" />
          <p className="text-lg text-gray-400 font-sans max-w-sm leading-relaxed">
            Crie e gerencie projetos completos de social media e design com a inteligência do V4 Studio.
          </p>

          <div className="space-y-4 pt-6">
            <div className="flex items-center gap-4 group">
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-brand-red group-hover:bg-brand-red group-hover:text-white transition-all duration-300">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold text-white/80 tracking-tight">Gestão de Projetos</span>
            </div>
            
            <div className="flex items-center gap-4 group">
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-brand-red group-hover:bg-brand-red group-hover:text-white transition-all duration-300">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold text-white/80 tracking-tight">Cronogramas de Conteúdo</span>
            </div>

            <div className="flex items-center gap-4 group">
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-brand-red group-hover:bg-brand-red group-hover:text-white transition-all duration-300">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold text-white/80 tracking-tight">Design Personalizado</span>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="relative z-10 flex items-center gap-6">
          <div className="flex -space-x-3">
             {[1].map(i => (
               <div key={i} className="w-10 h-10 rounded-full border-2 border-white/10 bg-white/5 flex items-center justify-center text-[10px] font-bold text-white/20">
                  <Shield className="w-4 h-4" />
               </div>
             ))}
          </div>
          <p className="text-xs font-bold text-white/20 uppercase tracking-widest">
            Acesso Restrito à Colaboradores . V4 Studio
          </p>
        </div>
      </div>

      {/* Right Side: Modern Minimalist Form (Light Style) */}
      <div className="w-full lg:w-[55%] flex items-center justify-center p-12 bg-page-bg">
        <div className="w-full max-w-md space-y-12 animate-fade-in">
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center text-brand-red shadow-sm border border-gray-100">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div className="px-3 py-1 bg-brand-red/5 border border-brand-red/10 rounded-full flex items-center gap-2">
                <Users2 className="w-3 h-3 text-brand-red" />
                <span className="text-[10px] font-bold text-brand-red uppercase tracking-widest">Acesso Usuário</span>
              </div>
            </div>
            <h1 className="text-4xl font-title font-bold text-gray-900 tracking-tighter leading-tight">
              Acesse a sua Conta
            </h1>
          </div>

          <form className="space-y-6" onSubmit={onSubmit}>
            <div className="space-y-5">
              <div className="space-y-2 group">
                <label className="text-sm font-semibold text-gray-700 ml-1" htmlFor="email">E-mail Corporativo</label>
                <Input 
                  id="email" type="email" placeholder="seu-email@v4.com" Icon={Mail} required 
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  className="!h-14 !rounded-lg border-gray-200 !bg-white focus:ring-brand-red/20 transition-all text-base"
                />
              </div>
              <div className="space-y-2 group">
                <div className="flex items-center justify-between ml-1">
                  <label className="text-sm font-semibold text-gray-700" htmlFor="password">Sua Senha</label>
                  <button type="button" onClick={onForgotPassword} className="text-xs font-medium text-brand-red hover:underline">
                    Esqueceu?
                  </button>
                </div>
                <Input 
                  id="password" type="password" placeholder="••••••••" Icon={Lock} required 
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  className="!h-14 !rounded-lg border-gray-200 !bg-white focus:ring-brand-red/20 transition-all text-base"
                />
              </div>
            </div>

            {error && (
              <div className="p-4 rounded-lg border border-red-100 bg-red-50 text-red-600 text-sm font-medium animate-shake">
                {error}
              </div>
            )}

            <div className="flex flex-col gap-6 pt-2">
              <Button 
                type="submit" 
                className="w-full !h-14 !text-base !rounded-lg !bg-brand-gradient text-white shadow-xl shadow-brand-red/20 hover:brightness-110 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 font-title font-bold uppercase tracking-wider flex items-center justify-center gap-3 group" 
                variant="primary"
              >
                <span>Acessar Studio</span>
                <ArrowRight className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" />
              </Button>
              
              <div className="flex items-center justify-center gap-2 text-sm text-gray-400">
                <span>Não tem conta?</span>
                <Link href="/register" className="font-bold text-brand-red hover:text-white transition-colors">
                  Solicite Acesso
                </Link>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
