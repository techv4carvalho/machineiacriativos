import React from 'react';
import { X, Calendar, Copy, Check, ExternalLink } from 'lucide-react';

interface CalendarSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string | undefined;
}

export function CalendarSyncModal({ isOpen, onClose, userId }: CalendarSyncModalProps) {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen || !userId) return null;

  // URL for the Cloud Function (adjust region/project if needed)
  const CALENDAR_URL = `https://subscribetocalendarsaas-em4ou2tg6q-rj.a.run.app?uid=${userId}`;
  
  // Google Calendar Add URL
  // We now use the dynamic redirect from the backend. 
  // This ensures the backend can control the exact feed URL passed to Google.
  const GOOGLE_CALENDAR_ADD_URL = `${CALENDAR_URL}&redirect=true`;

  const handleCopy = () => {
    navigator.clipboard.writeText(CALENDAR_URL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden flex flex-col shadow-2xl animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gray-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
              <Calendar className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-gray-800">Sincronizar Calendário</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          <p className="text-sm text-gray-600">
            Adicione seus posts e eventos diretamente ao seu Google Agenda.
          </p>

          {/* Option 1: Google Calendar Button */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-400 uppercase">Opção Recomendada</label>
            <a 
              href={GOOGLE_CALENDAR_ADD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors shadow-sm"
            >
              <Calendar className="w-4 h-4" />
              Adicionar ao Google Agenda
              <ExternalLink className="w-3 h-3 opacity-70" />
            </a>
          </div>


        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 font-medium transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
