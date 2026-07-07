'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui-base/Button';

const RegisterPage: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-black p-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-brand-red/10 blur-[120px] rounded-full mix-blend-screen opacity-70 animate-blob"></div>
        <div className="absolute top-[20%] -right-[10%] w-[50%] h-[50%] bg-brand-red/5 blur-[120px] rounded-full mix-blend-screen opacity-70 animate-blob animation-delay-2000"></div>
      </div>

      <div className="w-full max-w-md bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-10 text-center space-y-6 animate-slide-up shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
        <div className="mx-auto w-16 h-16 bg-brand-red/10 border border-brand-red/20 rounded-2xl flex items-center justify-center mb-2 text-brand-red shadow-inner">
          <ShieldAlert className="w-8 h-8" />
        </div>
        
        <div className="space-y-3">
          <h1 className="text-3xl font-semibold text-white tracking-tight">Solicite seu Acesso!</h1>
          <p className="text-gray-400 font-sans text-sm leading-relaxed">
            O V4 Studio | Creative opera em um ambiente restrito. Para colaboradores e novos parceiros, o cadastro é feito internamente.
          </p>
        </div>

        <div className="bg-white/5 p-4 rounded-xl border border-white/10 text-sm text-gray-300 mb-6">
          Entre em contato com o seu <span className="font-semibold text-brand-red">Squad Leader</span> ou <span className="font-semibold text-brand-red">Estrategista</span> para receber suas credenciais de acesso.
        </div>

        <Link href="/login" className="block w-full">
          <Button type="button" className="w-full !h-12 !text-base !rounded-lg !bg-white hover:!bg-gray-200 !text-black font-semibold shadow-lg shadow-white/5 transition-all hover:scale-[1.02] active:scale-[0.98]" variant="primary">
            Voltar para o Login
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default RegisterPage;
