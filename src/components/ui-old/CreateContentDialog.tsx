'use client';

import React, { useState } from 'react';
import { X, Sparkles, Loader2, Wand2 } from 'lucide-react';

interface CreateContentDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateContentDialog({ isOpen, onClose }: CreateContentDialogProps) {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    // TODO: Implement Gemini integration here
    setTimeout(() => {
        setLoading(false);
        onClose();
        // For now, just close. Later, redirect or show result.
        alert(`Gerando conteúdo sobre: ${topic} (Integração Gemini em breve)`);
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
      <div className="absolute inset-0" onClick={onClose}></div>

      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-8 relative animate-scale-in z-10 border border-gray-100">
        
        <div className="flex items-center justify-between mb-8">
          <div>
             <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-pink-500" />
                Novo Conteúdo IA
             </h3>
             <p className="text-sm text-gray-400">Descreva o que você quer criar e deixe a IA ajudar.</p>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 bg-gray-50 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-gray-700">Sobre o que vamos escrever?</label>
            <div className="relative">
                <textarea
                placeholder="Ex: 5 dicas para marketing digital em 2025..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-0 focus:ring-pink-100 focus:border-pink-500 outline-none transition-all resize-none h-32"
                autoFocus
                required
                />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || !topic}
              className="flex-1 px-4 py-3 text-sm font-bold text-base-text bg-gradient-to-r from-pink-500 to-red-600 rounded-lg hover:shadow-lg hover:shadow-pink-200 hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:scale-100 transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Gerando Mágica...
                  </>
              ) : (
                  <>
                    <Wand2 className="w-5 h-5" />
                    Gerar Conteúdo
                  </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
