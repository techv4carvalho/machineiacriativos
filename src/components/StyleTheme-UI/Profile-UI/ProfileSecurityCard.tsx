import React from "react";
import { ShieldAlert, KeyRound } from "lucide-react";

interface ProfileSecurityCardProps {
  onOpenPasswordModal: () => void;
}

export function ProfileSecurityCard({ onOpenPasswordModal }: ProfileSecurityCardProps) {
  return (
    <div className="card-dark-glass rounded-xl md:rounded-2xl shadow-2xl border border-white/10 p-4 md:p-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-32 h-32 bg-brand-red-dark/5 blur-3xl rounded-full pointer-events-none"></div>
      
      <h3 className="text-sm md:text-base font-title text-white mb-2 flex items-center gap-2 relative z-10">
        <ShieldAlert className="w-4 h-4 md:w-5 md:h-5 text-gray-600" />
        Segurança
      </h3>
      
      <p className="text-[11px] md:text-sm text-gray-400 mb-6 leading-relaxed relative z-10">
        Defina uma nova senha de acesso diretamente para a sua conta.
      </p>
      
      <button 
        onClick={onOpenPasswordModal}
        type="button" 
        className="w-full flex justify-center items-center gap-2 px-6 py-2.5 md:px-8 md:py-3 border border-white/10 shadow-sm text-sm md:text-base font-title font-medium rounded-xl md:rounded-2xl text-white bg-white/5 hover:bg-white/10 transition-all active:scale-95 relative z-10"
      >
        <KeyRound className="w-4 h-4 md:w-5 md:h-5 text-gray-400" />
        ALTERAR SENHA
      </button>
    </div>
  );
}
