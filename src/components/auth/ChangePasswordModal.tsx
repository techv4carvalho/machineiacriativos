import React, { useState } from "react";
import { updatePassword } from "firebase/auth";
import { auth } from "@/lib/firebase/firebaseConfig";
import { X, KeyRound, Eye, EyeOff, CheckCircle2, ShieldAlert } from "lucide-react";

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ChangePasswordModal({ isOpen, onClose }: ChangePasswordModalProps) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleClose = () => {
    // Reset states on close
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
    setError(null);
    setSuccess(false);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validations
    if (!password) {
      setError("Por favor, insira a nova senha.");
      return;
    }
    if (password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (password !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    const currentUser = auth.currentUser;
    if (!currentUser) {
      setError("Nenhum usuário autenticado encontrado. Por favor, faça login novamente.");
      return;
    }

    setLoading(true);

    try {
      await updatePassword(currentUser, password);
      setSuccess(true);
    } catch (err: any) {
      console.error("Erro ao alterar senha:", err);
      if (err.code === "auth/requires-recent-login") {
        setError(
          "Por motivos de segurança, você precisa fazer login novamente no aplicativo antes de alterar a sua senha."
        );
      } else {
        setError(
          err.message || "Ocorreu um erro ao atualizar sua senha. Tente novamente mais tarde."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 border border-gray-100">
        
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/80">
          <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2 font-title">
            <KeyRound className="w-5 h-5 text-brand-red" />
            Defina sua senha
          </h3>
          <button 
            onClick={handleClose} 
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-200 active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {success ? (
            <div className="flex flex-col items-center justify-center py-6 text-center space-y-4">
              <div className="w-16 h-16 bg-green-50 text-green-500 rounded-full flex items-center justify-center shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-gray-800 mb-2">Senha Atualizada!</h4>
                <p className="text-sm text-gray-400">
                  Sua senha foi redefinida com sucesso. Use sua nova senha no seu próximo acesso.
                </p>
              </div>
              <button 
                onClick={handleClose}
                className="mt-4 w-full py-2.5 text-sm font-semibold bg-gray-900 text-white rounded-xl hover:bg-black transition-all active:scale-[0.98] shadow-sm"
              >
                Concluir
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="p-3.5 text-xs font-semibold bg-red-50 text-red-600 rounded-xl border border-red-100 flex items-start gap-2.5 leading-relaxed">
                  <ShieldAlert className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Nova Senha */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 ml-1">Defina sua senha</label>
                <div className="relative">
                  <input 
                    required 
                    type={showPassword ? "text" : "password"} 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-4 pr-11 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-0 focus:ring-brand-black/20 focus:border-brand-red outline-none transition-all bg-gray-50/50 hover:bg-white focus:bg-white" 
                    placeholder="Sua nova senha" 
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Confirmar Senha */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 ml-1">Confirme a senha</label>
                <div className="relative">
                  <input 
                    required 
                    type={showConfirmPassword ? "text" : "password"} 
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-4 pr-11 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-0 focus:ring-brand-black/20 focus:border-brand-red outline-none transition-all bg-gray-50/50 hover:bg-white focus:bg-white" 
                    placeholder="Repita sua nova senha" 
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button 
                  disabled={loading} 
                  type="submit" 
                  className="w-full flex items-center justify-center py-3 text-sm font-semibold bg-brand-red text-white rounded-xl hover:bg-red-700 transition-all shadow-md shadow-brand-black/10 disabled:opacity-50 active:scale-[0.98]"
                >
                  {loading ? "Salvando..." : "Salvar"}
                </button>
              </div>
            </form>
          )}
        </div>

      </div>
    </div>
  );
}
