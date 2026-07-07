// lib/instagram-refresh.ts

const FB_APP_ID = process.env.FACEBOOK_APP_ID;
const FB_APP_SECRET = process.env.FACEBOOK_APP_SECRET;
const FB_API_VERSION = 'v21.0';

/**
 * Renova um Long-Lived User Token se ele ainda for válido.
 * Retorna o novo token e a nova data de expiração (em segundos).
 */
export async function refreshInstagramToken(oldToken: string) {
  try {
    const params = new URLSearchParams({
      grant_type: 'fb_exchange_token',
      client_id: FB_APP_ID!,
      client_secret: FB_APP_SECRET!,
      fb_exchange_token: oldToken, // O token atual
    });

    const response = await fetch(
      `https://graph.facebook.com/${FB_API_VERSION}/oauth/access_token?${params}`
    );

    const data = await response.json();

    if (data.error) {
      // Se der erro aqui, provavelmente o token já expirou ou foi revogado.
      // Ação recomendada: Marcar no banco que o usuário precisa relogar.
      console.error('Erro ao renovar token:', data.error);
      return null;
    }

    return {
      accessToken: data.access_token,
      expiresIn: data.expires_in, // Geralmente 5184000 segundos (60 dias)
    };
  } catch (error) {
    console.error('Erro de rede ou servidor:', error);
    return null;
  }
}