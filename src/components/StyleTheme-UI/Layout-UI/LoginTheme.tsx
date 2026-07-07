"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Mail, Lock, ArrowRight, Loader2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui-base/Button";
import { Input } from "@/components/ui-base/Input";

interface PremiumLoginViewProps {
  email: string;
  setEmail: (email: string) => void;
  password: string;
  setPassword: (password: string) => void;
  error: string | null;
  onSubmit: (e: React.FormEvent) => void;
  onForgotPassword: () => void;
  isLoading?: boolean;
}

export const PremiumLoginView: React.FC<PremiumLoginViewProps> = ({
  email,
  setEmail,
  password,
  setPassword,
  error,
  onSubmit,
  onForgotPassword,
  isLoading = false,
}) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div 
      className="min-h-screen w-full flex items-center justify-center p-8 bg-black relative overflow-hidden"
      style={{ fontFamily: "'Montserrat', sans-serif" }}
    >
      
      {/* Background Gradient Black Blur */}
      <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] rounded-full bg-white/5 blur-[150px] pointer-events-none mix-blend-screen" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-white/5 blur-[120px] pointer-events-none mix-blend-screen" />

      <div className="w-full max-w-[1100px] z-10 flex flex-col relative">
        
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
              Acesso Colaborador
            </span>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 lg:gap-12 min-h-[700px] items-center mt-4 lg:mt-0">
          
          {/* Left Side - Login Form */}
          <div className="flex flex-col items-center justify-center p-4 md:p-6 lg:p-10 order-2 lg:order-1">
            <div className="w-full max-w-[420px] space-y-6 md:space-y-8 animate-fade-in">
              <div className="text-left space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-red/10 border border-brand-red/20 rounded-full">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-red animate-pulse" />
                  <span className="text-[10px] font-bold text-brand-red uppercase tracking-widest">
                    COLABORADOR
                  </span>
                </div>
                <h1 className="text-4xl md:text-5xl font-title font-semibold tracking-tighter text-white">
                  Acesso
                </h1>
                <p className="text-xs md:text-sm text-gray-400">
                  Bem-vindo ao V4 Studio. Insira suas credenciais.
                </p>
              </div>

              <form onSubmit={onSubmit} className="space-y-4 md:space-y-6">
                <div className="space-y-3 md:space-y-5">
                  <div className="space-y-1.5 md:space-y-2">
                    <label htmlFor="email" className="text-[10px] md:text-xs font-title text-gray-300">
                      E-mail Corporativo
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Mail className="h-4 w-4 md:h-5 md:w-5 text-gray-400" />
                      </div>
                      <input
                        id="email"
                        type="email"
                        placeholder="seu-email@v4.com"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-md focus:ring-0 focus:ring-white/30 focus:border-white/30 text-white text-sm md:text-base placeholder:text-gray-600 outline-none transition-all card-dark-glass"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 md:space-y-2">
                    <div className="flex items-center justify-between">
                      <label htmlFor="password" className="text-[10px] md:text-xs font-title text-gray-300">
                        Sua Senha
                      </label>
                      <button
                        type="button"
                        onClick={onForgotPassword}
                        className="text-[10px] md:text-xs font-title text-white hover:text-brand-red transition-colors"
                      >
                        Esqueceu?
                      </button>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Lock className="h-4 w-4 md:h-5 md:w-5 text-gray-400" />
                      </div>
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 pr-12 py-2 bg-white/5 border border-white/10 rounded-md focus:ring-0 focus:ring-white/30 focus:border-white/30 text-white text-sm md:text-base placeholder:text-gray-600 outline-none transition-all card-dark-glass"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-white transition-colors"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4 md:h-5 md:w-5" />
                        ) : (
                          <Eye className="h-4 w-4 md:h-5 md:w-5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="p-4 rounded-md border border-red-500/20 bg-red-500/10 text-red-400 text-sm font-title animate-shake">
                    {error}
                  </div>
                )}

                <div className="pt-2 md:pt-4">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full px-6 py-2 md:px-8 bg-brand-red border border-brand-red/60 hover:bg-brand-red/80 text-white font-title rounded-md text-sm md:text-base transition-all duration-300 shadow-[0_0_15px_rgba(0,0,0,0.6)] flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        Acessar Studio
                        <ArrowRight className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>
                </div>

                <div className="text-center pt-2 md:pt-4">
                  <Link
                    href="/register"
                    className="text-xs md:text-sm font-title text-gray-400 hover:text-white transition-colors"
                  >
                    Não tem conta? <span className="text-brand-red font-bold">Solicite Acesso</span>
                  </Link>
                </div>
              </form>
            </div>
          </div>

          {/* Right Side - Image Section with Glass Card */}
          <div className="relative w-full h-[400px] lg:h-full lg:min-h-[700px] rounded-[2rem] lg:rounded-[3rem] overflow-hidden order-1 lg:order-2 border border-brand-red/50 flex items-center justify-center group">
            
            {/* Background Image (User's Attached Image) */}
            <div className="absolute inset-0 bg-black">
              <Image 
                src="/login-image.jpg" 
                alt="V4 Studio"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover opacity-80 group-hover:scale-105 transition-transform duration-1000"
              />
              {/* Overlay for better readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            </div>

            {/* Premium Frosted Glass Card Centered */}
            <div className="relative z-10 flex flex-col justify-center w-[65%] md:w-[75%] max-w-[200px] md:max-w-[260px] aspect-[4/5] lg:aspect-square bg-white/5 border border-brand-red/50 backdrop-blur-xl rounded-2xl md:rounded-3xl p-5 md:p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)] transform transition-transform duration-500 hover:scale-[1.02] before:absolute before:inset-0 before:bg-gradient-to-br before:from-white/10 before:to-transparent before:rounded-2xl before:md:rounded-3xl before:pointer-events-none">
              <div className="space-y-3 md:space-y-4 relative z-20">
                <div className="w-8 md:w-10 h-1 bg-brand-red rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
                <h2 className="text-xl md:text-2xl lg:text-3xl font-semibold font-title text-white tracking-tight leading-[1.1] drop-shadow-lg">
                  V4 Studio. <br />
                  <span className="text-white/80 font-light text-title md:text-xl lg:text-2xl">CREATIVE</span> <br />
                  <span className="text-white font-semibold font-title drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">DESIGN</span>
                </h2>
                
                <div className="pt-4 md:pt-6 flex items-center justify-between">
                  <span className="text-[10px] md:text-xs font-title text-white/70 tracking-widest uppercase drop-shadow-md">
                    Acesso Exclusivo
                  </span>
                  <div className="w-6 h-6 md:w-8 md:h-8 rounded-full border border-white/30 flex items-center justify-center bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer shadow-lg backdrop-blur-md">
                    <ArrowRight className="w-2.5 h-2.5 md:w-3 md:h-3" />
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
