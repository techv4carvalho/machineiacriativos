'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Mail, Shield, User as UserIcon, Lock, Eye, EyeOff, Loader2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui-base/Button';

interface AdminRegisterProps {
  firstName: string;
  setFirstName: (val: string) => void;
  lastName: string;
  setLastName: (val: string) => void;
  email: string;
  setEmail: (val: string) => void;
  cargo: string;
  setCargo: (val: string) => void;
  masterToken: string;
  setMasterToken: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  confirmPassword: string;
  setConfirmPassword: (val: string) => void;
  showPassword: boolean;
  setShowPassword: (val: boolean) => void;
  showConfirmPassword: boolean;
  setShowConfirmPassword: (val: boolean) => void;
  error: string | null;
  loading: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export const AdminRegisterVariant: React.FC<AdminRegisterProps> = ({
  firstName, setFirstName, lastName, setLastName, email, setEmail,
  cargo, setCargo, masterToken, setMasterToken, password, setPassword,
  confirmPassword, setConfirmPassword, showPassword, setShowPassword,
  showConfirmPassword, setShowConfirmPassword, error, loading, onSubmit
}) => {
  return (
    <div 
      className="min-h-screen w-full flex items-center justify-center p-4 md:p-6 lg:p-8 bg-black relative overflow-hidden"
      style={{ fontFamily: "'Montserrat', sans-serif" }}
    >
      {/* Background Gradient Black Blur */}
      <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] rounded-full bg-white/5 blur-[150px] pointer-events-none mix-blend-screen" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-white/5 blur-[120px] pointer-events-none mix-blend-screen" />

      <div className="w-full max-w-[1200px] z-10 flex flex-col relative my-auto">
        
        {/* Header Branding */}
        <div className="w-full flex justify-center lg:justify-start pt-8 pb-4 lg:pt-0 lg:pb-0 lg:absolute lg:top-0 lg:left-8 z-20 animate-fade-in">
          <div className="flex items-center gap-4">
            <Image 
              src="/login-logo.png" 
              alt="V4 Company" 
              width={130} 
              height={30} 
              className="object-contain"
            />
            <div className="h-5 w-[1px] bg-white/20" />
            <span className="text-[10px] md:text-xs font-bold tracking-[0.2em] text-white uppercase mt-0.5">
              Credencial
            </span>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 lg:gap-12 min-h-[700px] items-center mt-4 lg:mt-0">
          
          {/* Left Side - Register Form */}
          <div className="flex flex-col items-center justify-center p-4 md:p-6 lg:p-10 order-2 lg:order-1 w-full mt-10 lg:mt-2">
            <div className="w-full max-w-[500px] space-y-6 md:space-y-8 animate-fade-in">
              <div className="text-left space-y-4">
                <h1 className="text-3xl md:text-4xl font-title font-medium tracking-tighter text-white">
                  Acesso Master
                </h1>
                <p className="text-xs md:text-sm text-gray-400">
                 Crie sua conta e insira o TOKEN para liberar o acesso.
                </p>
              </div>

              <form onSubmit={onSubmit} className="space-y-4 md:space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Nome */}
                  <div className="space-y-1.5 md:space-y-2">
                    <label className="text-[10px] md:text-xs font-semibold text-gray-300">
                      Nome
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <UserIcon className="h-4 w-4 md:h-5 md:w-5 text-gray-400" />
                      </div>
                      <input
                        placeholder="Seu nome"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 md:py-4 bg-white/5 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red/30 focus:border-brand-red/50 focus:text-brand-red text-white text-sm md:text-base placeholder:text-gray-600 outline-none transition-all card-dark-glass"
                      />
                    </div>
                  </div>

                  {/* Sobrenome */}
                  <div className="space-y-1.5 md:space-y-2">
                    <label className="text-[10px] md:text-xs font-semibold text-gray-300">
                      Sobrenome
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <UserIcon className="h-4 w-4 md:h-5 md:w-5 text-gray-400" />
                      </div>
                      <input
                        placeholder="Seu sobrenome"
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 md:py-4 bg-white/5 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red/30 focus:border-brand-red/50 focus:text-brand-red text-white text-sm md:text-base placeholder:text-gray-600 outline-none transition-all card-dark-glass"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div className="md:col-span-2 space-y-1.5 md:space-y-2">
                    <label className="text-[10px] md:text-xs font-semibold text-gray-300">
                      E-mail Corporativo
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Mail className="h-4 w-4 md:h-5 md:w-5 text-gray-400" />
                      </div>
                      <input
                        type="email"
                        placeholder="master@v4.com"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 md:py-4 bg-white/5 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red/30 focus:border-brand-red/50 focus:text-brand-red text-white text-sm md:text-base placeholder:text-gray-600 outline-none transition-all card-dark-glass"
                      />
                    </div>
                  </div>

                  {/* Hierarquia */}
                  <div className="space-y-1.5 md:space-y-2">
                    <label className="text-[10px] md:text-xs font-semibold text-gray-300">
                      Hierarquia
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Shield className="h-4 w-4 md:h-5 md:w-5 text-gray-400" />
                      </div>
                      <select
                        value={cargo}
                        onChange={(e) => setCargo(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 md:py-4 bg-white/5 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red/30 focus:border-brand-red/50 focus:text-brand-red text-white text-sm md:text-base outline-none transition-all card-dark-glass appearance-none"
                        required
                      >
                        <option value="CEO / SOCIO" className="bg-black">CEO / SOCIO</option>
                        <option value="DEVELOPER / TI" className="bg-black">DEVELOPER / TI</option>
                      </select>
                    </div>
                  </div>

                  {/* Token */}
                  <div className="space-y-1.5 md:space-y-2">
                    <label className="text-[10px] md:text-xs font-semibold text-brand-red">
                      Token de Ativação
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Lock className="h-4 w-4 md:h-5 md:w-5 text-brand-red" />
                      </div>
                      <input
                        type="password"
                        placeholder="••••••••"
                        required
                        value={masterToken}
                        onChange={(e) => setMasterToken(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 md:py-4 bg-brand-red/5 border border-brand-red/30 rounded-md focus:ring-0 focus:ring-brand-red/50 focus:border-brand-red text-white text-sm md:text-base placeholder:text-gray-400 outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Senha */}
                  <div className="space-y-1.5 md:space-y-2">
                    <label className="text-[10px] md:text-xs font-semibold text-gray-300">
                      Definir Senha
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Lock className="h-4 w-4 md:h-5 md:w-5 text-gray-400" />
                      </div>
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Senha master"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 pr-12 py-3 md:py-4 bg-white/5 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red/30 focus:border-brand-red/50 focus:text-brand-red text-white text-sm md:text-base placeholder:text-gray-600 outline-none transition-all card-dark-glass"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-white transition-colors"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4 md:h-5 md:w-5" /> : <Eye className="h-4 w-4 md:h-5 md:w-5" />}
                      </button>
                    </div>
                  </div>

                  {/* Repetir Senha */}
                  <div className="space-y-1.5 md:space-y-2">
                    <label className="text-[10px] md:text-xs font-semibold text-gray-300">
                      Repetir Senha
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Lock className="h-4 w-4 md:h-5 md:w-5 text-gray-400" />
                      </div>
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirmar"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full pl-10 pr-12 py-3 md:py-4 bg-white/5 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red/30 focus:border-brand-red/50 focus:text-brand-red text-white text-sm md:text-base placeholder:text-gray-600 outline-none transition-all card-dark-glass"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-white transition-colors"
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4 md:h-5 md:w-5" /> : <Eye className="h-4 w-4 md:h-5 md:w-5" />}
                      </button>
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="p-4 rounded-md border border-red-500/20 bg-red-500/10 text-red-400 text-sm font-medium animate-shake text-center">
                    {error}
                  </div>
                )}

                <div className="pt-2 md:pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full px-6 py-3 md:px-8 md:py-4 bg-brand-red hover:bg-red-600 text-white font-semibold rounded-md text-sm md:text-base transition-all duration-300 shadow-[0_0_15px_rgba(245,72,20,0.3)] flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed uppercase tracking-widest"
                  >
                    {loading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        Ativar Credenciais
                        <ArrowRight className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>
                </div>

                <div className="text-center pt-2 md:pt-4">
                  <Link
                    href="/admin/login"
                    className="text-xs md:text-sm font-medium text-gray-400 hover:text-white transition-colors"
                  >
                    Já possui acesso? <span className="text-brand-red font-bold underline underline-offset-4">Fazer Login</span>
                  </Link>
                </div>
              </form>
            </div>
          </div>

          {/* Right Side - Image Section with Glass Card */}
          <div className="relative w-full h-[400px] lg:h-full lg:min-h-[700px] rounded-[2rem] lg:rounded-[3rem] overflow-hidden order-1 lg:order-2 border border-brand-red/30 flex items-center justify-center group">
            
            {/* Background Image (Admin) */}
            <div className="absolute inset-0 bg-black">
              <Image 
                src="/login-image-adm.jpg" 
                alt="V4 Studio Admin"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover opacity-80 group-hover:scale-105 transition-transform duration-1000"
              />
              {/* Overlay for better readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
            </div>

            {/* Premium Frosted Glass Card Centered */}
            <div className="relative z-10 flex flex-col justify-center w-[65%] md:w-[75%] max-w-[200px] md:max-w-[260px] aspect-[4/5] lg:aspect-square bg-white/5 border border-brand-red/30 backdrop-blur-xl rounded-2xl md:rounded-3xl p-5 md:p-6 shadow-[0_8px_32px_rgba(0,0,0,0.5)] transform transition-transform duration-500 hover:scale-[1.02] before:absolute before:inset-0 before:bg-gradient-to-br before:from-white/10 before:to-transparent before:rounded-2xl before:md:rounded-3xl before:pointer-events-none">
              <div className="space-y-3 md:space-y-4 relative z-20">
                <div className="w-8 md:w-10 h-1 bg-brand-red rounded-full shadow-[0_0_10px_rgba(245,72,20,0.8)]" />
                <h2 className="text-xl md:text-2xl lg:text-3xl font-semibold text-white tracking-tight leading-[1.1] drop-shadow-lg">
                  V4 Studio. <br />
                  <span className="text-white/80 font-light text-base md:text-xl lg:text-2xl">ACCESS</span> <br />
                  <span className="text-brand-red drop-shadow-[0_0_15px_rgba(245,72,20,0.5)]">MASTER</span>
                </h2>
                
                <div className="pt-4 md:pt-6 flex items-center justify-between">
                  <span className="text-[10px] md:text-xs font-medium text-white/70 tracking-widest uppercase drop-shadow-md">
                    Security Level
                  </span>
                  <div className="w-6 h-6 md:w-8 md:h-8 rounded-full border border-brand-red/50 flex items-center justify-center bg-brand-red/20 text-brand-red shadow-[0_0_10px_rgba(245,72,20,0.3)]">
                    <Shield className="w-2.5 h-2.5 md:w-3 md:h-3" />
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
