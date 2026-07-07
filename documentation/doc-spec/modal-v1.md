Modal V1 - Estrutura e Estilização
Este documento detalha o mapeamento do componente de Modal (V1) presente no arquivo src/components/StyleTheme-UI/Content-UI/CalendarPreview.tsx.

1. Dimensões e Posicionamento
Overlay (Fundo): Ocupa toda a tela (fixed inset-0) com z-index: 50.
Container do Modal:
Largura máxima: max-w-2xl
Altura máxima: 90% da altura da viewport (max-h-[90vh]).
Área de Conteúdo (Scroll): Espaçamento interno padrão de p-6 em todas as bordas.
2. Layout Estrutural
O modal possui um layout flexível orientado em coluna (flex-col), garantindo que o conteúdo rolável não quebre os elementos de navegação. Ele é dividido em três blocos principais:

Header (Fixo no topo): Agrupa os badges, o título do post e o botão de fechar.
Content (Área de Scroll): Área central rolável (overflow-y-auto) organizada com espaçamentos verticais consistentes (space-y-6). Contém seções para:
Estrutura POST
Legenda Sugerida
Hashtags e CTA (divididos lado a lado em telas médias e grandes com um grid de duas colunas: grid grid-cols-1 md:grid-cols-2).
Footer (Fixo na base): Contêiner flexível contendo as ações secundárias e principais, alinhadas à direita (flex justify-end gap-3).
3. Style (Estilo) e Tema
A estética segue um padrão de UI Premium (Dark Mode com leves toques de Glassmorphism):

Arredondamento: Bordas bem arredondadas no container principal para um visual moderno (rounded-2xl md:rounded-3xl).
Sombras e Profundidade: O modal flutua sobre um overlay preto fosco que desfoca o fundo (bg-black/60 backdrop-blur-sm), projetando uma sombra densa (shadow-[0_0_40px_rgba(0,0,0,0.5)]).
Animações (Micro-interações):
O overlay de fundo entra de forma suave com animate-fade-in.
A caixa do modal ganha ênfase ao ser aberta via animate-scale-in.
Tipografia: Mescla inteligente de font-sans para legibilidade em descrições e font-title para títulos marcantes e subtítulos em caixa alta (uppercase tracking-wide).
4. Colors (Cores)
A paleta prioriza o conforto visual e o destaque das informações:

Backgrounds:
Base do Modal: bg-[#0a0a0a]
Header e Footer: Branco muito transparente para criar divisões sutis (bg-white/5).
Caixas de Leitura (Estrutura e Legenda): bg-[#1a1a1a].
Bordas: Delimitadores internos quase imperceptíveis (border-white/5 e border-white/10).
Marcadores Visuais (Badges Decorativos): Pílulas arredondadas coloridas ajudam o usuário a escanear a informação.
"Estrutura POST" e "Hashtags": bg-brand-red.
"Legenda Sugerida": bg-pink-500.
"Call to Action (CTA)": bg-purple-500.
Fontes: Variação de tons de cinza (text-gray-300, text-gray-400) e títulos absolutos em branco (text-white).
5. Estrutura do Header e Footer
Header do Modal
Badges Iniciais:
Rótulo de formato da postagem indicando o tipo (Ex: CARROSSEL 3).
Um selo de status (Congelado), caso aplicável, estilizado em azul (bg-blue-500/10 e borda border-blue-500/20).
Título: Texto grande e de alto contraste, alinhado à esquerda.
Botão de Fechar: Ícone "X" (Lucide) alinhado no extremo direito superior, com feedback visual no hover (hover:bg-white/10 e hover:text-white).
Footer do Modal
Botão Fechar (Alternativo): Alinhado à esquerda do flex-container ao receber a margem mr-auto. Possui estilo de transparência leve.
Botão POST: Estilo secundário (bg-white/10) com o ícone de 'Mais' (Plus).
Botão Gerar Imagem: Call-to-action principal da janela, preenchido na cor vermelha padrão da marca (bg-brand-red/50 hover:bg-brand-red/70) e acompanhado do ícone ImageIcon.