import React from "react";

interface ProfileStatusCardProps {
  firstName: string;
  lastName: string;
  email: string;
  accessLevel: string;
  statusUser: string;
}

export function ProfileStatusCard({
  firstName,
  lastName,
  email,
  accessLevel,
  statusUser
}: ProfileStatusCardProps) {
  const getBadge = (level: string) => {
    if (level === 'adm_master') return { label: 'MASTER', class: 'bg-brand-red-dark/10 text-brand-red-dark border border-brand-red-dark/20' };
    if (level === 'squad_adm' || level === 'client_user') return { label: 'ADM', class: 'bg-brand-red-dark/10 text-brand-red-dark border border-brand-red-dark/20' };
    return { label: 'PRO', class: 'bg-blue-500/10 text-blue-400 border border-blue-500/20' };
  };

  const badge = getBadge(accessLevel);

  return (
    <div className="card-dark-glass rounded-2xl md:rounded-3xl shadow-2xl border border-white/10 p-4 md:p-8 flex flex-col items-center text-center relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-brand-red-dark/10 blur-3xl rounded-full"></div>
      
      {/* Box Grande p/ Avatar - mantemos o design do avatar conforme pedido mas sem quebrar mobile-config */}
      <div className="w-16 h-16 md:w-24 md:h-24 rounded-2xl md:rounded-3xl bg-brand-red-dark text-white flex items-center justify-center text-2xl md:text-4xl font-bold shadow-[0_0_20px_rgba(97,18,8,0.5)] mb-6 transition-transform hover:scale-105 duration-300 relative z-10">
        {firstName.charAt(0) || "U"}
      </div>
      
      {/* Tipografia */}
      <h2 className="text-base md:text-xl font-medium text-white font-title relative z-10">
        {firstName} {lastName}
      </h2>
      <p className="text-[11px] md:text-sm font-sans text-gray-400 mb-3 relative z-10">
        {email}
      </p>
      
      <div className="flex gap-2 relative z-10">
        <span className={`px-2 md:px-2.5 py-0.5 md:py-1 rounded-md text-[10px] md:text-xs font-title uppercase tracking-wider ${badge.class}`}>
          {badge.label}
        </span>
        <span className={`px-2 md:px-2.5 py-0.5 md:py-1 rounded-md border text-[10px] md:text-xs font-title uppercase tracking-wider ${
          statusUser === 'ativo' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-gray-800/50 text-gray-500 border-gray-700'
        }`}>
          {statusUser || 'Ativo'}
        </span>
      </div>
    </div>
  );
}
