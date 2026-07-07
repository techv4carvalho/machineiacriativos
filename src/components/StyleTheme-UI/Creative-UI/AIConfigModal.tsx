import React, { useState, useEffect } from 'react';
import { Settings, Sparkles, Save, X, Bot, Zap } from 'lucide-react';
import { studioService } from '@/services/studioService';

interface AIConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: any;
  partnerId?: string; // New: optional partner context
}

export const AIConfigModal: React.FC<AIConfigModalProps> = ({ isOpen, onClose, userProfile, partnerId }) => {
  const [modelAi, setModelAi] = useState<'gemini-3.5-flash' | 'openai-4.5' | 'claude-3.5'>('gemini-3.5-flash');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Load current config from profile if exists
      if (userProfile?.defaultModelAi) {
        setModelAi(userProfile.defaultModelAi);
      }
    }
  }, [isOpen, userProfile, partnerId]);


  const handleSaveConfig = async () => {
    setIsSaving(true);
    try {
      // Save global AI preference to user profile directly
      await studioService.updateUserProfile(userProfile.email, { 
        defaultModelAi: modelAi
      });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[50] flex items-center justify-center p-2 bg-black/80 backdrop-blur-md animate-fade-in duration-300">
      <div className="card-dark-glass rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-white/10 relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-red-dark/10 blur-3xl rounded-full"></div>
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-white/10 flex items-center justify-between bg-[#0a0a0a]/50 relative z-10">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="w-10 h-10 bg-white/5 border border-white/10 rounded-lg flex items-center justify-center shadow-[2px_2px_5px_#0a0a0a,-2px_-2px_5px_#222222]">
              <Settings className="text-brand-red-dark w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-medium text-white font-title tracking-tight">Configurações de IA</h2>
              <p className="text-xs md:text-sm text-gray-400 font-sans mt-1">Personalize os modelos e estilos de geração</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-brand-red-dark hover:bg-brand-red-dark/10 rounded-md transition-all">
            <X className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>

        <div className="p-6 md:p-8 space-y-6 max-h-[70vh] overflow-y-auto relative z-10 custom-scrollbar">
          {/* Model Selection */}
          <div className="space-y-2">
            <h3 className="text-sm font-title text-gray-400 uppercase tracking-wide flex items-center gap-2">
              Modelo de Inteligência Artificial
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={() => setModelAi('gemini-3.5-flash')}
                className={`p-3 rounded-md border transition-all flex items-center gap-3 text-left ${
                  modelAi === 'gemini-3.5-flash' ? 'border-brand-red-dark bg-brand-red-dark/5 shadow-[0_0_15px_rgba(97,18,8,0.2)]' : 'border-white/10 card-dark-glass hover:border-white/20'
                }`}
              >
                <div className={`w-10 h-10 rounded-md flex items-center justify-center border ${modelAi === 'gemini-3.5-flash' ? 'bg-brand-red-dark/20 border-brand-red-dark/30 text-brand-red-dark' : 'bg-white/5 border-white/10 text-gray-400'}`}>
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-title text-white text-sm leading-tight">GEMINI 3.1</div>
                  <div className="text-[9px] text-brand-red-dark uppercase font-sans font-bold mt-0.5 tracking-wide">Nano Banana</div>
                </div>
              </button>

              <button
                onClick={() => setModelAi('openai-4.5')}
                className={`p-3 rounded-md border transition-all flex items-center gap-3 text-left ${
                  modelAi === 'openai-4.5' ? 'border-brand-red-dark bg-brand-red-dark/5 shadow-[0_0_15px_rgba(97,18,8,0.2)]' : 'border-white/10 card-dark-glass hover:border-white/20'
                }`}
              >
                <div className={`w-10 h-10 rounded-md flex items-center justify-center border ${modelAi === 'openai-4.5' ? 'bg-brand-red-dark/20 border-brand-red-dark/30 text-brand-red-dark' : 'bg-white/5 border-white/10 text-gray-400'}`}>
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-title text-white text-sm leading-tight">GPT-4o</div>
                  <div className="text-[9px] text-brand-red-dark uppercase font-sans font-bold mt-0.5 tracking-wide">Open AI</div>
                </div>
              </button>

              <button
                onClick={() => setModelAi('claude-3.5')}
                className={`p-3 rounded-md border transition-all flex items-center gap-3 text-left ${
                  modelAi === 'claude-3.5' ? 'border-brand-red-dark bg-brand-red-dark/5 shadow-[0_0_15px_rgba(97,18,8,0.2)]' : 'border-white/10 card-dark-glass hover:border-white/20'
                }`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center border ${modelAi === 'claude-3.5' ? 'bg-brand-red-dark/20 border-brand-red-dark/30 text-brand-red-dark' : 'bg-white/5 border-white/10 text-gray-400'}`}>
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-title text-white text-sm leading-tight">CLAUDE 3.5</div>
                  <div className="text-[9px] text-brand-red-dark uppercase font-sans font-bold mt-0.5 tracking-wide">Anthropic</div>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 md:p-6 border-t border-white/10 flex justify-end gap-3 md:gap-4 relative z-10 bg-[#0a0a0a]/50">
          <button onClick={onClose} className="px-6 py-2.5 text-sm md:text-base font-sans text-gray-400 hover:bg-white/5 rounded-md transition-all">
            Cancelar
          </button>
          <button
            onClick={handleSaveConfig}
            disabled={isSaving}
            className="px-4 py-1.5 md:px-8 md:py-1.5 text-sm md:text-base font-sans bg-brand-red-dark/50 text-white rounded-md hover:bg-brand-red-dark transition-all flex items-center gap-2 active:scale-95"
          >
            {isSaving ? <Loader2 className="w-4 h-4 md:w-5 md:h-5 animate-spin" /> : <Save className="w-4 h-4 md:w-5 md:h-5" />}
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
};

const Loader2 = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4"/><path d="m16.2 7.8 2.9-2.9"/><path d="M18 12h4"/><path d="m16.2 16.2 2.9 2.9"/><path d="M12 18v4"/><path d="m4.9 19.1 2.9-2.9"/><path d="M2 12h4"/><path d="m4.9 4.9 2.9 2.9"/></svg>
);
