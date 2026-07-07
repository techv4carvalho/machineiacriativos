export const PartnerInviteEmail = (name: string, email: string, pass: string, actionUrl: string) => `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Acesso Liberado - Portal do Cliente V4 Studio</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;800&display=swap');
        
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            background-color: #F8FAFC;
            margin: 0;
            padding: 0;
            -webkit-font-smoothing: antialiased;
        }

        .container {
            max-width: 600px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 32px;
            overflow: hidden;
            box-shadow: 0 20px 50px rgba(0, 0, 0, 0.05);
            border: 1px solid #F1F5F9;
        }

        .header {
            background-color: #000000;
            padding: 40px;
            text-align: center;
        }

        .content {
            padding: 48px;
        }

        .logo {
            width: 140px;
            height: auto;
        }

        .badge {
            display: inline-block;
            background-color: rgba(153, 11, 11, 0.1);
            color: #990b0b;
            padding: 6px 14px;
            border-radius: 100px;
            font-size: 11px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            margin-bottom: 24px;
        }

        h1 {
            color: #0F172A;
            font-size: 28px;
            font-weight: 800;
            line-height: 1.2;
            margin: 0 0 16px 0;
            letter-spacing: -0.02em;
        }

        p {
            color: #475569;
            font-size: 16px;
            line-height: 1.6;
            margin: 0 0 24px 0;
        }

        .credentials-box {
            background-color: #F8FAFC;
            border: 1px solid #E2E8F0;
            border-radius: 20px;
            padding: 24px;
            margin: 32px 0;
        }

        .credential-item {
            margin-bottom: 12px;
        }

        .credential-item:last-child {
            margin-bottom: 0;
        }

        .credential-label {
            display: block;
            color: #64748B;
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: 4px;
        }

        .credential-value {
            color: #0F172A;
            font-size: 15px;
            font-weight: 600;
            font-family: monospace;
        }

        .button {
            display: inline-block;
            background: linear-gradient(135deg, #990b0b 0%, #1a0202 100%);
            color: #ffffff !important;
            padding: 18px 36px;
            text-decoration: none;
            border-radius: 18px;
            font-weight: 700;
            font-size: 16px;
            text-align: center;
            box-shadow: 0 10px 25px rgba(153, 11, 11, 0.25);
            transition: all 0.2s ease;
            width: calc(100% - 72px);
        }

        .footer {
            background-color: #F8FAFC;
            padding: 32px 48px;
            text-align: center;
            border-top: 1px solid #F1F5F9;
        }

        .footer p {
            color: #94A3B8;
            font-size: 12px;
            margin: 0;
            line-height: 1.5;
        }

        .highlight {
            color: #990b0b;
            font-weight: 700;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <img src="https://studiov4carvalho.com.br/login-logo.png" alt="V4 Studio" class="logo">
        </div>
        
        <div class="content">
            <div class="badge">Acesso Liberado</div>
            <h1>Bem-vindo ao Portal<br>do Cliente V4.</h1>
            <p>Olá <strong>${name}</strong>,</p>
            <p>Seu acesso exclusivo ao portal de aprovação e acompanhamento de conteúdos do <strong>V4 Studio | Creative</strong> foi liberado com sucesso.</p>
            
            <div class="credentials-box">
                <div class="credential-item">
                    <span class="credential-label">E-mail de Acesso</span>
                    <span class="credential-value">${email}</span>
                </div>
                <div class="credential-item">
                    <span class="credential-label">Senha Temporária</span>
                    <span class="credential-value">${pass}</span>
                </div>
            </div>

            <p>Faça seu acesso utilizando as credenciais acima. Ao acessar pela primeira vez, recomendamos que <strong>redefina sua senha</strong> utilizando a opção "Esqueci minha senha" na tela de login para garantir a segurança da sua conta.</p>

            <div style="text-align: center; margin-top: 40px;">
                <a href="${actionUrl}" class="button">Acessar Portal do Cliente</a>
            </div>
        </div>

        <div class="footer">
            <p>Este é o seu portal exclusivo para aprovações e visualização de entregáveis da V4 Company.<br>
            Se encontrar qualquer problema, contate o seu Gestor de Conta.</p>
        </div>
    </div>
</body>
</html>
`;
