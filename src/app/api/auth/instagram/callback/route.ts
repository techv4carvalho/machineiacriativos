import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { db } from '@/lib/firebase/firebaseAdmin'; // Adjust path if necessary, was identified as src/lib/firebase/firebaseAdmin.ts
import { FieldValue } from 'firebase-admin/firestore';

const FB_APP_ID = process.env.FACEBOOK_APP_ID;
const FB_APP_SECRET = process.env.FACEBOOK_APP_SECRET;
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;
const FB_API_VERSION = 'v21.0';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const error = searchParams.get('error');

    // 1. Tratamento de Erro (Usuário negou permissão)
    if (error) {
      return NextResponse.json({ error: `Erro na autenticação: ${error}` }, { status: 400 });
    }

    if (!code || !state) {
      return NextResponse.json({ error: 'Código ou State ausentes.' }, { status: 400 });
    }

    // 2. Validação CSRF
    const cookieStore = await cookies();
    const storedState = cookieStore.get('auth_state')?.value;

    if (!storedState || storedState !== state) {
      return NextResponse.json({ error: 'State inválido ou expirado. Tente novamente.' }, { status: 403 });
    }

    // Limpar o cookie
    cookieStore.delete('auth_state');

    // 3. Decodificar State para obter strategyId e userId
    let strategyId: string;
    let userId: string;
    
    try {
      const decodedState = JSON.parse(Buffer.from(state, 'base64').toString('utf-8'));
      strategyId = decodedState.strategyId;
      userId = decodedState.userId;
    } catch (e) {
      return NextResponse.json({ error: 'Falha ao decodificar state.' }, { status: 400 });
    }

    if (!strategyId || !userId) {
      return NextResponse.json({ error: 'Strategy ID ou User ID não encontrados no state.' }, { status: 400 });
    }

    // 4. Resolver Email do Usuário (Necessário para o caminho do Firestore)
    // Usamos o auth do admin para garantir segurança e pegar o email correto
    let userEmail: string;
    try {
      // Importamos auth dinamicamente para garantir que é o admin auth
      const { auth } = await import('@/lib/firebase/firebaseAdmin'); 
      const userRecord = await auth.getUser(userId);
      if (!userRecord.email) {
         throw new Error('Usuário sem email cadastrado.');
      }
      userEmail = userRecord.email;
    } catch (e: any) {
        console.error('Erro ao buscar usuário:', e);
        return NextResponse.json({ error: 'Falha ao identificar usuário proprietário.' }, { status: 500 });
    }

    // 5. Troca de Tokens (Token Exchange)
    const redirectUri = `${BASE_URL}/api/auth/instagram/callback`;
    
    // 5a. Short-lived Token
    const tokenParams = new URLSearchParams({
      client_id: FB_APP_ID!,
      client_secret: FB_APP_SECRET!,
      redirect_uri: redirectUri,
      code: code,
    });

    const tokenRes = await fetch(`https://graph.facebook.com/${FB_API_VERSION}/oauth/access_token?${tokenParams}`);
    const tokenData = await tokenRes.json();

    if (tokenData.error) {
      return NextResponse.json({ error: tokenData.error.message }, { status: 400 });
    }

    const shortLivedToken = tokenData.access_token;

    // 5b. Long-lived Token
    const longTokenParams = new URLSearchParams({
      grant_type: 'fb_exchange_token',
      client_id: FB_APP_ID!,
      client_secret: FB_APP_SECRET!,
      fb_exchange_token: shortLivedToken,
    });

    const longTokenRes = await fetch(`https://graph.facebook.com/${FB_API_VERSION}/oauth/access_token?${longTokenParams}`);
    const longTokenData = await longTokenRes.json();

    if (longTokenData.error) {
      return NextResponse.json({ error: longTokenData.error.message }, { status: 400 });
    }

    const longLivedToken = longTokenData.access_token;
    const expiresSeconds = longTokenData.expires_in || 5184000; // Default 60 dias

    // 6. Descoberta de Ativos (Asset Discovery)
    // Buscamos as páginas do usuário e verificamos se tem instagram_business_account
    const pagesRes = await fetch(
      `https://graph.facebook.com/${FB_API_VERSION}/me/accounts?access_token=${longLivedToken}&fields=id,name,access_token,instagram_business_account{id,username}`
    );
    const pagesData = await pagesRes.json();

    if (pagesData.error) {
      return NextResponse.json({ error: pagesData.error.message }, { status: 400 });
    }

    const pages = pagesData.data || [];
    const connectedPage = pages.find((p: any) => p.instagram_business_account);

    if (!connectedPage) {
      return NextResponse.json({ 
        error: 'Nenhum conta do Instagram Business encontrada vinculada às suas Páginas do Facebook.' 
      }, { status: 404 });
    }

    // 7. Persistência no Firestore
    // Caminho: users/{email}/brandProfiles/{strategyId}
    const connectionData = {
      instagramConnection: {
        isActive: true,
        instagramId: connectedPage.instagram_business_account.id,
        instagramUsername: connectedPage.instagram_business_account.username || '',
        facebookPageId: connectedPage.id,
        facebookPageName: connectedPage.name,
        accessToken: longLivedToken, // Importante: Salvar o Token Longo
        tokenExpiresAt: Date.now() + (expiresSeconds * 1000),
        connectedAt: new Date().toISOString()
      }
    };

    console.log(`Salvando conexão Instagram para BrandProfile ${strategyId} do usuário ${userEmail}`);
    
    // Caminho corrigido: users -> email -> brandProfiles -> strategyId
    await db.collection('users').doc(userEmail).collection('brandProfiles').doc(strategyId).set(connectionData, { merge: true });

    // 8. Redirecionamento de Sucesso
    // Redireciona para o dashboard da estratégia
    return NextResponse.redirect(`${BASE_URL}/dashboard/profile-conect/${strategyId}?success=true`);

  } catch (error: any) {
    console.error('Erro no Callback do Instagram:', error);
    return NextResponse.json({ error: 'Erro interno no servidor', details: error.message }, { status: 500 });
  }
}
