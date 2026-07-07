import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { db } from '@/lib/firebase/firebaseAdmin'; // Usamos o Admin SDK no backend para bypassar regras de segurança

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  if (error) {
    return NextResponse.json({ error: `Autorização negada ou falhou: ${error}` }, { status: 400 });
  }

  const cookieStore = await cookies();
  const savedState = cookieStore.get('canva_state')?.value;
  const codeVerifier = cookieStore.get('canva_code_verifier')?.value;
  const userEmail = cookieStore.get('canva_auth_email')?.value;

  if (!code || !state || !savedState || !codeVerifier) {
    return NextResponse.json({ error: 'Parâmetros ausentes ou sessão expirada. Tente novamente.' }, { status: 400 });
  }

  // Prevenção de CSRF
  if (state !== savedState) {
    return NextResponse.json({ error: 'Incompatibilidade de State (Possível ataque CSRF).' }, { status: 403 });
  }

  const clientId = process.env['CANVA_CLIENT_ID-2'];
  const clientSecret = process.env['CANVA_CLIENT_SECRET-2'];
  const redirectUri = process.env['CANVA_URL_CALLBACK-2'] || 'https://studiov4carvalho.com.br/callback';

  if (!clientId || !clientSecret) {
    return NextResponse.json({ error: 'Credenciais do Canva (ID ou Secret) ausentes no servidor.' }, { status: 500 });
  }

  // O Canva exige Basic Auth com clientId:clientSecret em Base64
  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  try {
    const response = await fetch('https://api.canva.com/rest/v1/oauth/token', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code_verifier: codeVerifier,
        code: code,
        redirect_uri: redirectUri
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Erro ao trocar token do Canva:', data);
      return NextResponse.json({ error: 'Falha ao trocar o código pelo token', details: data }, { status: response.status });
    }

    // Se temos o e-mail, salvamos no Firestore do usuário
    if (userEmail && db) {
      const userRef = db.collection('users').doc(userEmail.toLowerCase());
      await userRef.set({
        canva_integration: {
          access_token: data.access_token,
          refresh_token: data.refresh_token,
          expires_in: data.expires_in,
          updatedAt: new Date()
        }
      }, { merge: true });
      console.log(`Tokens do Canva salvos com sucesso para ${userEmail}`);
    } else {
      console.warn('userEmail não encontrado nos cookies ou db falhou. Tokens gerados mas não vinculados.');
    }

    // Limpar os cookies de segurança
    cookieStore.delete('canva_state');
    cookieStore.delete('canva_code_verifier');
    cookieStore.delete('canva_auth_email');

    // Redireciona de volta para o Dashboard com sucesso!
    const dashboardUrl = new URL('/dashboard?canva_auth=success', request.url);
    return NextResponse.redirect(dashboardUrl);

  } catch (err) {
    console.error('Erro inesperado no Callback do Canva:', err);
    return NextResponse.json({ error: 'Erro interno no servidor' }, { status: 500 });
  }
}
