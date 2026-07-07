import React from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDanger?: boolean;
}

export function ThemeConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  isDanger = false
}: ConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="card-dark-glass rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden transform transition-all scale-100 animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="p-5 flex items-start gap-4">
             <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-[#151515] border border-white/5",
                isDanger ? 'text-brand-red' : 'text-brand-red-dark'
             )}>
               <AlertCircle className="w-5 h-5" />
             </div>
             <div className="flex-1">
                 <h3 className="text-lg font-title font-semibold text-white leading-tight">{title}</h3>
                 <p className="text-sm text-gray-400 font-sans mt-1">{message}</p>
             </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-white/5 flex items-center justify-end gap-3 border-t border-white/10">
            <button 
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-white bg-white/5 border border-white/10 rounded-md hover:bg-white/10 transition-colors"
            >
                {cancelText}
            </button>
            <button 
                onClick={() => {
                    onConfirm();
                    onClose();
                }}
                className={cn(
                    "px-6 py-2 text-sm font-medium text-white rounded-md shadow-lg transition-all transform active:scale-95",
                    isDanger 
                        ? 'bg-brand-red hover:brightness-110 shadow-brand-red/20' 
                        : 'bg-brand-red-dark hover:opacity-90 shadow-brand-red-dark/20'
                )}
            >
                {confirmText}
            </button>
        </div>
      </div>
    </div>
  );
}
