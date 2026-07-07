import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { cookies } from 'next/headers';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get('email'); // O e-mail do usuário que está conectando o Canva

  const clientId = process.env['CANVA_CLIENT_ID-2'];
  const redirectUri = process.env['CANVA_URL_CALLBACK-2'] || 'https://studiov4carvalho.com.br/callback';
  
  if (!clientId || !redirectUri) {
    return NextResponse.json({ error: 'CANVA_CLIENT_ID or CANVA_URL_CALLBACK not configured' }, { status: 500 });
  }

  // Generate PKCE code_verifier and code_challenge
  const codeVerifier = crypto.randomBytes(96).toString('base64url');
  const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url');
  
  // Generate state para CSRF
  const state = crypto.randomBytes(96).toString('base64url');

  // Armazena no cookie para verificar no callback
  const cookieStore = await cookies();
  cookieStore.set('canva_code_verifier', codeVerifier, { httpOnly: true, secure: true, maxAge: 60 * 15 }); // 15 minutos
  cookieStore.set('canva_state', state, { httpOnly: true, secure: true, maxAge: 60 * 15 });
  
  if (email) {
    cookieStore.set('canva_auth_email', email, { httpOnly: true, secure: true, maxAge: 60 * 15 });
  }

  // Definir escopos exatos que mapeamos no Blueprint (incluindo Write)
  const scopes = [
    'asset:read',
    'asset:write',
    'folder:read',
    'folder:write',
    'design:content:read',
    'design:content:write',
    'design:meta:read',
    'brandtemplate:content:read',
    'brandtemplate:meta:read',
    'profile:read'
  ].join(' ');

  const authUrl = new URL('https://www.canva.com/api/oauth/authorize');
  authUrl.searchParams.append('code_challenge', codeChallenge);
  authUrl.searchParams.append('code_challenge_method', 's256');
  authUrl.searchParams.append('scope', scopes);
  authUrl.searchParams.append('response_type', 'code');
  authUrl.searchParams.append('client_id', clientId);
  authUrl.searchParams.append('state', state);
  authUrl.searchParams.append('redirect_uri', redirectUri);

  // Redireciona o usuário para a página de permissão do Canva
  return NextResponse.redirect(authUrl.toString());
}
