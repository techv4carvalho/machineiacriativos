import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import crypto from 'crypto';

const FB_APP_ID = process.env.FACEBOOK_APP_ID;
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;
const FB_API_VERSION = 'v21.0';
const SCOPES = ['instagram_basic', 'instagram_content_publish', 'pages_show_list', 'pages_read_engagement'];

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  // 1. Capturar o strategyId e userId da URL
  const { searchParams } = new URL(req.url);
  const strategyId = searchParams.get('strategyId');
  const userId = searchParams.get('userId');

  if (!strategyId || !userId) {
    return NextResponse.json({ error: 'Strategy ID e User ID são obrigatórios.' }, { status: 400 });
  }

  // 2. Criar um objeto de State complexo
  const stateData = {
    random: crypto.randomBytes(16).toString('hex'), // Segurança anti-CSRF
    strategyId: strategyId, // O contexto que precisamos preservar
    userId: userId // Necessário para reconstruir o caminho do Firestore
  };

  // Convertemos para string (JSON) e depois Base64 para ficar limpo na URL
  const stateString = Buffer.from(JSON.stringify(stateData)).toString('base64');

  // 3. Salvar no Cookie (para validar na volta)
  const cookieStore = await cookies();
  cookieStore.set('auth_state', stateString, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 5,
    path: '/',
  });

  // 4. Redirecionar
  const redirectUri = `${BASE_URL}/api/auth/instagram/callback`;
  const params = new URLSearchParams({
    client_id: FB_APP_ID!,
    redirect_uri: redirectUri,
    state: stateString, // Enviamos o pacote completo para a Meta
    scope: SCOPES.join(','),
    response_type: 'code',
  });

  return NextResponse.redirect(`https://www.facebook.com/${FB_API_VERSION}/dialog/oauth?${params.toString()}`);
}