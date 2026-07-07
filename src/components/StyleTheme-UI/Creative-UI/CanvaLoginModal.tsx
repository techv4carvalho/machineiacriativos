import React, { useState } from 'react';
import { X, Lock, Mail } from 'lucide-react';
import { toast } from 'sonner';

interface CanvaLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (email: string, senha: string) => void;
}

export function CanvaLoginModal({ isOpen, onClose, onLogin }: CanvaLoginModalProps) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !senha) {
      toast.error('Preencha todos os campos');
      return;
    }
    onLogin(email, senha);
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="absolute inset-0" onClick={onClose}></div>
      <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl relative animate-scale-in border border-gray-100">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#5e5aff] rounded-lg flex items-center justify-center shadow-md">
              <div className="w-4 h-4 rounded-full border-2 border-white flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
              </div>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 font-title">Login Canva</h2>
              <p className="text-xs text-gray-400 font-sans mt-0.5">Conecte sua conta para continuar</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
              <Mail className="w-4 h-4 text-gray-400" /> Email
            </label>
            <input 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#5e5aff] focus:bg-white transition-all shadow-sm"
              placeholder="seu@email.com"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
              <Lock className="w-4 h-4 text-gray-400" /> Senha
            </label>
            <input 
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#5e5aff] focus:bg-white transition-all shadow-sm"
              placeholder="••••••••"
            />
          </div>
          <div className="pt-4">
            <button 
              type="submit"
              className="w-full py-3 bg-[#5e5aff] text-white rounded-xl text-sm font-bold hover:brightness-110 transition-all flex items-center justify-center gap-2 shadow-md shadow-[#5e5aff]/20"
            >
              Fazer Login
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
