//src/components/ui/CookieBanner.tsx

'use client'; // <-- Essencial: Interage com o estado e o navegador

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

const CookieBanner = () => {
  // Estado para controlar a visibilidade do banner
  const [isVisible, setIsVisible] = useState(false);

  // 1. useEffect: Executa no lado do cliente, após o componente montar
  useEffect(() => {
    // Verificamos no localStorage se o consentimento já foi dado
    const consent = localStorage.getItem('cookie_consent');
    if (consent !== 'true') {
      // Se não houver consentimento, tornamos o banner visível
      setIsVisible(true);
    }
  }, []); // O array vazio [] garante que isso execute apenas uma vez

  // 2. Função para lidar com o aceite
  const handleAccept = () => {
    // Escondemos o banner da tela imediatamente
    setIsVisible(false);
    // Salvamos a escolha do usuário no localStorage
    localStorage.setItem('cookie_consent', 'true');
  };

  // 3. Se o banner não deve ser visível, não renderizamos nada
  if (!isVisible) {
    return null;
  }

  // 4. A renderização do banner
  return (
    <div className="fixed bottom-4 left-4 right-4 z-50">
      <div className="container mx-auto max-w-4xl bg-white rounded-2xl shadow-2xl p-4 ring-1 ring-black/5">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-base-text font-body text-center sm:text-left">
            Nós usamos cookies para melhorar sua experiência em nosso site. Ao
            continuar, você concorda com nossas{' '}
            <Link href="/politicas-de-privacidade" className="font-bold hover:text-brand-red underline">
              Políticas de Privacidade
            </Link>
            .
          </p>
          <button
            onClick={handleAccept}
            className="bg-brand-red text-white font-semibold py-2 px-6 rounded-full hover:scale-105 transition-transform flex-shrink-0"
          >
            Aceitar
          </button>
        </div>
      </div>
    </div>
  );
};

export default CookieBanner;