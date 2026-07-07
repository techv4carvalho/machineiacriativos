"use client";

import React from "react";
import { UserCircle, ShieldAlert } from "lucide-react";
import { auth } from "@/lib/firebase/firebaseConfig";
import { usePartnerContext } from "@/providers/partner-provider";

export default function PartnerProfilePage() {
  const currentUserEmail = auth.currentUser?.email || "usuario@parceiro.com";
  const { activePartner } = usePartnerContext();

  return (
    <div className="space-y-4 md:space-y-8 max-w-4xl">
      <div>
        <h1 className="text-xl md:text-3xl font-bold font-title text-gray-900 flex items-center gap-2">
          <UserCircle className="w-6 h-6 md:w-8 md:h-8 text-brand-red mb-1" />
          Perfil do Parceiro
        </h1>
        <p className="text-gray-400 font-sans text-xs md:text-base mt-1.5 md:mt-2">
          Informações da sua conta de acesso ao portal exclusivo.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <div className="bg-white rounded-2xl md:rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 p-8 md:p-12 flex flex-col items-center text-center">
          <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl md:rounded-3xl bg-brand-red text-white flex items-center justify-center text-3xl md:text-4xl font-bold shadow-xl shadow-red-100 mb-6 uppercase">
            {activePartner?.nome_empresa?.[0] || "P"}
          </div>
          <h2 className="text-lg md:text-xl font-bold text-gray-900 mb-1">{activePartner?.nome_empresa || "Acesso Parceiro"}</h2>
          <p className="text-xs md:text-sm text-gray-400 font-medium mb-6">{currentUserEmail}</p>
          <span className="px-3 py-1.5 rounded-xl text-[10px] md:text-[11px] font-bold uppercase tracking-widest bg-black-50 text-brand-red border border-red-100">
            Partner_User
          </span>
        </div>

        <div className="bg-white rounded-2xl md:rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 p-8 md:p-10">
          <h3 className="text-sm md:text-base font-bold text-gray-900 mb-4 md:mb-6 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 md:w-5 md:h-5 text-brand-red" />
            Segurança e Dados
          </h3>
          <p className="text-[11px] md:text-xs text-gray-400 font-medium mb-6 md:mb-8 leading-relaxed">
            Caso precise alterar as informações da sua empresa ou senha de acesso, entre em contato diretamente com seu <span className="font-bold text-gray-900">Estrategista V4</span> responsável pela conta.
          </p>
          <div className="p-4 bg-gray-50/50 rounded-2xl border border-gray-50">
             <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Suporte Direto</p>
             <p className="text-xs md:text-sm font-bold text-gray-900 mt-1">suporte@v4company.com</p>
          </div>
        </div>
      </div>
    </div>
  );
}
