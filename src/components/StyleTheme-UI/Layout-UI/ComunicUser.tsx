import React, { useCallback } from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import { toast } from 'sonner';

export type MessageType = 'success' | 'error' | 'info';

interface ComunicUserProps {
  message: string;
  type: MessageType;
  t: string | number; // sonner toast id
}

export function ComunicUser({ message, type, t }: ComunicUserProps) {
  return (
    <div className="bg-[#141417]/95 backdrop-blur-md border border-white/10 p-4 rounded-2xl shadow-2xl flex items-center gap-3 w-full sm:w-[350px]">
      {type === 'success' && <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />}
      {type === 'error' && <AlertCircle className="w-5 h-5 text-[#F54814] shrink-0" />}
      {type === 'info' && <Info className="w-5 h-5 text-blue-500 shrink-0" />}
      
      <p className="text-white text-sm font-medium flex-1">{message}</p>
      
      <button 
        onClick={() => toast.dismiss(t)} 
        className="text-gray-400 hover:text-white transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export const useComunicUser = () => {
  const showComunic = useCallback((message: string, type: MessageType = 'info') => {
    toast.custom((t) => <ComunicUser message={message} type={type} t={t} />, {
      duration: 5000,
    });
  }, []);

  return { showComunic };
};
