import React from 'react';
import { 
  CheckCircle, 
  AlertCircle, 
  Info, 
  XCircle, 
  X,
  Bell
} from 'lucide-react';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  type?: NotificationType;
  buttonText?: string;
  onConfirm?: () => void;
  cancelText?: string;
}

export function NotificationModal({
  isOpen,
  onClose,
  title,
  message,
  type = 'success',
  buttonText = 'Entendido',
  onConfirm,
  cancelText = 'Cancelar'
}: NotificationModalProps) {
  if (!isOpen) return null;

  const config = {
    success: {
      icon: CheckCircle,
      color: 'text-green-400',
      bg: 'bg-green-500/10',
      border: 'border-green-500/20',
      btnBg: 'bg-[#14C95E] hover:brightness-110 text-white',
      shadow: ''
    },
    error: {
      icon: XCircle,
      color: 'text-brand-red',
      bg: 'bg-brand-red/10',
      border: 'border-brand-red/20',
      btnBg: 'bg-brand-red hover:brightness-110 text-white',
      shadow: ''
    },
    warning: {
      icon: AlertCircle,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/20',
      btnBg: 'bg-amber-500 hover:brightness-110 text-white',
      shadow: ''
    },
    info: {
      icon: Info,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/20',
      btnBg: 'bg-blue-500 hover:brightness-110 text-white',
      shadow: ''
    }
  };

  const { icon: Icon, color, bg, border, btnBg, shadow } = config[type];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div 
        className="absolute inset-0" 
        onClick={onClose}
      ></div>
      
      <div className="bg-[#161616] rounded-2xl max-w-sm w-full overflow-hidden transform transition-all scale-100 animate-scale-in relative z-10 border border-white/10 shadow-2xl">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-8 text-center">
          {/* Icon Badge */}
          <div className={`
            w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center
            ${bg} ${color} border ${border}
          `}>
            <Icon className="w-8 h-8" />
          </div>

          <h3 className="text-xl font-bold text-white leading-tight mb-2 font-title">
            {title}
          </h3>
          <p className="text-sm text-gray-400 font-sans leading-relaxed">
            {message}
          </p>
        </div>

        {/* Footer Action */}
        <div className="px-8 pb-8 flex flex-col gap-3">
          {onConfirm ? (
            <div className="flex gap-3">
              <button 
                onClick={onClose}
                className="flex-1 py-3 text-sm font-sans font-medium text-gray-300 bg-white/5 border border-white/10 hover:bg-white/10 rounded-md transition-all"
              >
                {cancelText}
              </button>
              <button 
                onClick={onConfirm}
                className={`
                  flex-1 py-3 text-sm font-title font-bold rounded-md transition-all transform active:scale-95
                  ${btnBg} ${shadow}
                `}
              >
                {buttonText}
              </button>
            </div>
          ) : (
            <button 
              onClick={onClose}
              className={`
                w-full py-3 text-sm font-title font-bold rounded-md transition-all transform active:scale-95
                ${btnBg} ${shadow}
              `}
            >
              {buttonText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
