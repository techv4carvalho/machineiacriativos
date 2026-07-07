import React, { useState } from 'react';
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase/firebaseConfig";
import { X, Mail, ShieldAlert, CheckCircle2 } from "lucide-react";

interface ResetAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultEmail?: string;
}

export function ResetAuthModal({ isOpen, onClose, defaultEmail = "" }: ResetAuthModalProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      await sendPasswordResetEmail(auth, email);
      setSuccess(true);
    } catch (err: any) {
      console.error("Erro no ResetAuth:", err);
      // Mantém a mensagem genérica por segurança (não revelar se o email existe)
      setSuccess(true); 
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/80">
          <h3 className="font-semibold text-lg text-gray-800 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-brand-red" />
            Recuperação de Acesso
          </h3>
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {success ? (
            <div className="flex flex-col items-center justify-center py-6 text-center space-y-4">
              <div className="w-16 h-16 bg-green-50 text-green-500 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-gray-800 mb-2">E-mail Enviado!</h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Se o e-mail <span className="font-semibold">{email}</span> estiver cadastrado, você receberá um link com instruções para redefinir a sua senha.
                </p>
              </div>
              <button 
                onClick={onClose}
                className="mt-4 w-full py-2.5 text-sm font-medium bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Voltar para o início
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2 text-center">
                <p className="text-sm text-gray-600 leading-relaxed">
                  Esqueceu sua senha? Não se preocupe. Insira seu e-mail corporativo abaixo para solicitar a redefinição.
                </p>
              </div>

              {error && (
                 <div className="p-3 text-sm bg-black-50 text-red-600 rounded-lg border border-red-100 text-center">
                   {error}
                 </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 ml-1">E-mail</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="w-4 h-4 text-gray-400" />
                  </div>
                  <input 
                    required 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-0 focus:ring-brand-black/20 focus:border-brand-red outline-none transition-all bg-gray-50/50 hover:bg-white focus:bg-white" 
                    placeholder="seuemail@v4company.com" 
                  />
                </div>
              </div>

              <div className="pt-2">
                <button 
                  disabled={loading || !email} 
                  type="submit" 
                  className="w-full flex items-center justify-center py-3 text-sm font-semibold bg-brand-red text-white rounded-xl hover:bg-red-700 transition-all shadow-sm shadow-brand-black/20 disabled:opacity-50 active:scale-[0.98]"
                >
                  {loading ? "Gerando....." : "Enviar link de recuperação"}
                </button>
              </div>
            </form>
          )}
        </div>

      </div>
    </div>
  );
}
