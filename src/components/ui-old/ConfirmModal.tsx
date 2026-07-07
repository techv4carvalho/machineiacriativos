import React from 'react';
import { AlertCircle, X } from 'lucide-react';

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

export function ConfirmModal({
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
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden transform transition-all scale-100 animate-scale-in">
        
        {/* Header */}
        <div className="p-5 flex items-start gap-4">
             <div className={`
                w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0
                ${isDanger ? 'bg-brand-red/5 text-brand-red' : 'bg-blue-50 text-blue-500'}
             `}>
               <AlertCircle className="w-5 h-5" />
             </div>
             <div className="flex-1">
                 <h3 className="text-lg font-bold text-gray-900 leading-tight">{title}</h3>
                 <p className="text-sm text-gray-400 mt-1">{message}</p>
             </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 flex items-center justify-end gap-3 border-t border-gray-100">
            <button 
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
                {cancelText}
            </button>
            <button 
                onClick={() => {
                    onConfirm();
                    onClose();
                }}
                className={`
                    px-6 py-2 text-sm font-bold text-white rounded-xl shadow-lg transition-all transform active:scale-95
                    ${isDanger 
                        ? 'bg-brand-gradient hover:brightness-110 shadow-brand-black/20' 
                        : 'bg-gray-900 hover:bg-gray-800 shadow-gray-900/20'}
                `}
            >
                {confirmText}
            </button>
        </div>
      </div>
    </div>
  );
}
