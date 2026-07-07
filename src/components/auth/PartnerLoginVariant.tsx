'use client';

import React from 'react';
import Link from 'next/link';
import { Mail, Lock, ChevronRight, BarChart3, Shield, Rocket, ShieldCheck, Activity, Users2 } from "lucide-react"; 
import { Button } from '@/components/ui-base/Button';
import { Input } from '@/components/ui-base/Input';
import Image from 'next/image';

interface PartnerLoginProps {
  email: string;
  setEmail: (email: string) => void;
  password: string;
  setPassword: (password: string) => void;
  error: string | null;
  loading: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onForgotPassword: () => void;
}

export const PartnerLoginVariant: React.FC<PartnerLoginProps> = ({
  email, setEmail, password, setPassword, error, loading, onSubmit, onForgotPassword
}) => {
  return (
    <div className="flex min-h-screen w-full bg-white overflow-hidden font-sans">
      {/* Left Side: Professional Growth Visual */}
      <div className="hidden lg:flex w-1/2 relative bg-brand-gradient-dark flex-col justify-between p-20 overflow-hidden">
        {/* Gradients Overlay */}
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.1)_0%,transparent_50%)]" />

        {/* Brand Header */}
        <div className="relative z-10 flex items-center gap-4">
          <Image src="/login-logo.png" alt="V4 Studio" width={160} height={40} className="h-10 w-auto object-contain brightness-0 invert" />
          <div className="w-px h-6 bg-white/20" />
          <span className="text-[10px] font-bold text-white/40 uppercase tracking-[0.3em]">Partner Portal</span>
        </div>

        {/* Hero Text */}
        <div className="relative z-10 space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md">
            <span className="flex h-2 w-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs font-bold text-white/80 uppercase tracking-wider">Business Intelligence</span>
          </div>
          
          <h2 className="text-6xl font-title font-bold text-white tracking-tighter leading-[0.95]">
            ACOMPANHE<br />
            <span className="text-brand-red">RESULTADOS</span><br />
            V4 STUDIO.
          </h2>
          <p className="text-xl text-white/40 font-sans max-w-sm leading-relaxed font-medium">
            Acompanhe a performance de seus projetos, aprove criativos e visualize o ROI de suas campanhas.
          </p>
          
          <div className="space-y-4 pt-6">
            <div className="flex items-center gap-4 group">
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-brand-red group-hover:bg-brand-red group-hover:text-white transition-all duration-300">
                <Rocket className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold text-white/80 tracking-tight">Social Media</span>
            </div>
            
            <div className="flex items-center gap-4 group">
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-brand-red group-hover:bg-brand-red group-hover:text-white transition-all duration-300">
                <BarChart3 className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold text-white/80 tracking-tight">Métricas ADS</span>
            </div>

            <div className="flex items-center gap-4 group">
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-brand-red group-hover:bg-brand-red group-hover:text-white transition-all duration-300">
                <Activity className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold text-white/80 tracking-tight">Tracking API</span>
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
            Acesso Restrito à Parceiros . V4 Studio
          </p>
        </div>
      </div>

      {/* Right Side: Clean Professional Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-12 bg-white relative">
        <div className="w-full max-w-md space-y-12 animate-slide-up relative z-10">
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gray-50 rounded-xl flex items-center justify-center text-brand-red shadow-inner">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div className="px-3 py-1 bg-brand-red/5 border border-brand-red/10 rounded-full flex items-center gap-2">
                <Users2 className="w-3 h-3 text-brand-red" />
                <span className="text-[10px] font-bold text-brand-red uppercase tracking-widest">Acesso Parceiro</span>
              </div>
            </div>
            <div className="space-y-2">
              <h1 className="text-4xl font-title font-bold text-gray-900 tracking-tighter">Login do Parceiro</h1>
              <p className="text-gray-400 font-sans font-medium text-sm">Acesse o portal de gestão da sua conta.</p>
            </div>
          </div>

          <form className="space-y-8" onSubmit={onSubmit}>
            <div className="space-y-6">
              <div className="space-y-2 group">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] group-focus-within:text-brand-red transition-colors ml-1" htmlFor="email">E-mail Corporativo</label>
                <Input 
                  id="email" type="email" placeholder="contato@empresa.com" Icon={Mail} required 
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  className="!h-16 !rounded-xl !border-gray-100 !bg-gray-50/50 focus:!bg-white focus:!border-brand-red focus:ring-4 focus:ring-brand-red/5 transition-all text-base text-gray-900 placeholder-gray-300"
                />
              </div>
              <div className="space-y-2 group">
                <div className="flex items-center justify-between ml-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] group-focus-within:text-brand-red transition-colors" htmlFor="password">Sua Senha</label>
                  <button type="button" onClick={onForgotPassword} className="text-[10px] font-bold text-gray-400 hover:text-brand-red uppercase tracking-widest transition-colors">
                    Recuperar
                  </button>
                </div>
                <Input 
                  id="password" type="password" placeholder="••••••••" Icon={Lock} required 
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  className="!h-16 !rounded-xl !border-gray-100 !bg-gray-50/50 focus:!bg-white focus:!border-brand-red focus:ring-4 focus:ring-brand-red/5 transition-all text-base text-gray-900 placeholder-gray-300"
                />
              </div>
            </div>

            {error && (
              <div className="p-4 rounded-2xl border border-brand-red/10 bg-brand-red/5 text-brand-red text-sm font-medium animate-shake">
                {error}
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full !h-16 !text-lg !rounded-xl bg-brand-gradient hover:opacity-90 !text-white transition-all duration-500 font-title font-bold uppercase tracking-widest flex items-center justify-center gap-3 group shadow-2xl shadow-brand-red/20 disabled:opacity-50" 
              variant="primary"
              disabled={loading}
            >
              <span>{loading ? 'Validando...' : 'Acessar Portal'}</span>
              <ChevronRight className="w-6 h-6 transform group-hover:translate-x-1 transition-transform" />
            </Button>
          </form>

          <div className="pt-8 text-center">
            <p className="text-gray-400 text-xs font-medium">
              Ainda não é um parceiro?{' '}
              <a href="https://v4company.com" target="_blank" className="text-brand-red font-bold hover:underline transition-colors">
                Conheça a V4
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
