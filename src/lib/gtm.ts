// Caminho do arquivo: src/lib/gtm.ts

// --- Tipos para Dados do Usuário (Enhanced Match Quality) ---
export interface UserData {
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  externalId?: string;
  cpf?: string;
  cargo?: string;
}

// Definição do evento GTM com suporte a parâmetros do Facebook (fbp/fbc)
type GtmEvent = {
  eventName: string;
  data?: Record<string, unknown>;
  userData?: UserData; // Dados explícitos do usuário para normalização
  eventId?: string;
};

declare global {
  interface Window {
    dataLayer: Record<string, unknown>[];
  }
}


// --- Helpers para Cookies do Facebook (para CAPI) ---
const getCookie = (name: string): string | undefined => {
  if (typeof document === 'undefined') return undefined;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift();
  return undefined;
};

const getFbcFromUrl = (): string | undefined => {
  if (typeof window === 'undefined') return undefined;
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const fbclid = searchParams.get('fbclid');
    if (fbclid) {
      return `fb.1.${Date.now()}.${fbclid}`;
    }
  } catch (e) {
    console.error("Error parsing fbclid", e);
  }
  return undefined;
};

// --- Normalização de Dados (Requisito Meta) ---
const normalize = (value: string | undefined): string | undefined => {
  if (!value) return undefined;
  return value.trim().toLowerCase();
};

export const getGAClientId = (): string | undefined => {
  try {
    const gaCookie = document.cookie
      .split('; ')
      .find(row => row.startsWith('_ga='));

    if (!gaCookie) {
      console.warn('GTM: Cookie _ga não encontrado.');
      return undefined;
    }
    const parts = gaCookie.split('.');
    if (parts.length >= 4) {
        return parts.slice(2).join('.');
    }
    return undefined;
  } catch (error) {
    console.error('GTM: Erro ao obter client_id:', error);
    return undefined;
  }
};


export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;

// Helper para gerar ID único caso não exista um
export const generateEventId = () => `evt_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

export const pageview = (page_path: string, eventId?: string) => {
  if (typeof window !== 'undefined') {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'page_view',
      page_path: page_path,
      event_id: eventId || generateEventId(),
    });
  }
};

/**
 * Dispara evento para o Data Layer.
 * Automaticamente anexa fbp/fbc e normaliza dados do usuário se fornecidos.
 */
export const event = ({ eventName, data, userData, eventId }: GtmEvent) => {
  if (typeof window !== 'undefined') {
    window.dataLayer = window.dataLayer || [];
    
    const gaClientId = getGAClientId();
    const fbp = getCookie('_fbp');
    let fbc = getCookie('_fbc');



    // Fallback: Try to get fbc from URL if cookie is missing (fbc might not be written yet on first hit)
    if (!fbc) {
        fbc = getFbcFromUrl();
    }

    // Preparar objeto user_data padrão para o GTM e CAPI
    const formattedUserData = {
      email: userData?.email ? normalize(userData.email) : undefined,
      phone_number: userData?.phone ? normalize(userData.phone) : undefined,
      first_name: userData?.firstName ? normalize(userData.firstName) : undefined,
      last_name: userData?.lastName ? normalize(userData.lastName) : undefined,
      city: userData?.city ? normalize(userData.city) : undefined,
      region: userData?.state ? normalize(userData.state) : undefined,
      postal_code: userData?.zip ? normalize(userData.zip) : undefined,
      country: userData?.country ? normalize(userData.country) : undefined,
      external_id: userData?.externalId || gaClientId,
      cargo: userData?.cargo ? normalize(userData.cargo) : undefined,
    };

    // Clean undefined keys
    (Object.keys(formattedUserData) as (keyof typeof formattedUserData)[]).forEach(key => {
      if (formattedUserData[key] === undefined) {
        delete formattedUserData[key];
      }
    });

    window.dataLayer.push({
      event: eventName,
      gaClientId,
      fbp,
      fbc,
      event_id: eventId || generateEventId(),
      user_data: formattedUserData,
      ...data,
    });
  }
};
