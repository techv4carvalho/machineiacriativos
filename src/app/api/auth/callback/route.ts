import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

// Configurações
const FB_APP_ID = process.env.FACEBOOK_APP_ID;
const FB_APP_SECRET = process.env.FACEBOOK_APP_SECRET;
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;
const FB_API_VERSION = 'v21.0';

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  // 1. Tratamento de Erro Inicial (Usuário cancelou ou houve erro na Meta)
  if (error) {
    return NextResponse.redirect(`${BASE_URL}/integrations?error=facebook_auth_failed`);
  }

  if (!code || !state) {
    return NextResponse.json({ error: 'Código ou State ausentes.' }, { status: 400 });
  }

  // 2. Validação de Segurança (CSRF)
  const cookieStore = await cookies();
  const savedState = cookieStore.get('auth_state')?.value;

  if (state !== savedState) {
    return NextResponse.json({ error: 'State mismatch. Possível ataque CSRF.' }, { status: 403 });
  }

  // Limpar o cookie de state (não precisamos mais dele)
  cookieStore.delete('auth_state');

  try {
    const redirectUri = `${BASE_URL}/api/auth/instagram/callback`;

    // 3. Trocar o "Code" por um "Short-Lived Access Token" (dura 1 hora)
    const tokenParams = new URLSearchParams({
      client_id: FB_APP_ID!,
      client_secret: FB_APP_SECRET!,
      redirect_uri: redirectUri,
      code: code,
    });

    const tokenRes = await fetch(
      `https://graph.facebook.com/${FB_API_VERSION}/oauth/access_token?${tokenParams}`
    );
    const tokenData = await tokenRes.json();

    if (tokenData.error) throw new Error(tokenData.error.message);
    const shortLivedToken = tokenData.access_token;

    // 4. Trocar o "Short-Lived" por um "Long-Lived Access Token" (dura 60 dias)
    // Isso é crucial para não pedir login toda hora.
    const longLivedParams = new URLSearchParams({
      grant_type: 'fb_exchange_token',
      client_id: FB_APP_ID!,
      client_secret: FB_APP_SECRET!,
      fb_exchange_token: shortLivedToken,
    });

    const longLivedRes = await fetch(
      `https://graph.facebook.com/${FB_API_VERSION}/oauth/access_token?${longLivedParams}`
    );
    const longLivedData = await longLivedRes.json();
    const finalToken = longLivedData.access_token || shortLivedToken; // Fallback se falhar

    // 5. Descobrir a Conta do Instagram Business vinculada
    // Precisamos listar as Páginas do usuário e ver qual tem um instagram_business_account conectado.
    const pagesRes = await fetch(
      `https://graph.facebook.com/${FB_API_VERSION}/me/accounts?access_token=${finalToken}&fields=name,id,instagram_business_account{id,username,profile_picture_url},access_token`
    );
    const pagesData = await pagesRes.json();

    // Filtra a primeira página que tem uma conta de Instagram Business conectada
    const connectedPage = pagesData.data?.find((page: any) => page.instagram_business_account);

    if (!connectedPage) {
      return NextResponse.redirect(`${BASE_URL}/integrations?error=no_instagram_business_found`);
    }

    // Dados prontos para salvar
    const integrationData = {
      provider: 'instagram',
      facebookPageId: connectedPage.id,
      facebookPageName: connectedPage.name,
      // O token da página geralmente é melhor para automação do que o do usuário, 
      // mas para simplicidade inicial, guardamos o Long-Lived User Token.
      accessToken: finalToken, 
      instagramId: connectedPage.instagram_business_account.id,
      instagramUsername: connectedPage.instagram_business_account.username,
      connectedAt: new Date().toISOString(),
      expiresIn: longLivedData.expires_in, // Em segundos (geralmente 60 dias)
    };

    // =================================================================================
    // ⚠️ PONTO DE INTEGRAÇÃO COM SEU FIREBASE
    // =================================================================================
    // Aqui você precisa salvar 'integrationData' no Firestore.
    // Como não tenho acesso ao seu 'lib/firebase', vou simular o log.
    // O ideal é salvar dentro de: users/{userId}/integrations/instagram
    
    console.log('>>> SUCESSO! DADOS PARA SALVAR NO FIREBASE:', integrationData);
    
    // Exemplo (descomente e ajuste conforme sua lib):
    // const userId = getUserIdFromSession(req); // Sua lógica de auth
    // await db.collection('users').doc(userId).update({ instagramIntegration: integrationData });
    // =================================================================================

    // 6. Redirecionar para o sucesso
    return NextResponse.redirect(`${BASE_URL}/dashboard/profile-conect?success=true`);

  } catch (err: any) {
    console.error('Erro na integração:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}