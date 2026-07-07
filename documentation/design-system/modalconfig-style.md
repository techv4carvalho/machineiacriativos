# Design System - Especificação do Card / Modal de Criação (CreatePostCraft)

## 1. Visão Geral
Este documento detalha o padrão visual e de layout estrutural adotado no componente `CreatePostCraft.tsx`, um modal/card premium focado na criação de conteúdo (PostCraft). O design respeita rigorosamente as diretrizes globais de UI do Studio V4, em especial o **Premium Dark Theme (Glassmorphism)**, adaptando-se do Mobile para o Desktop (Mobile-First).

## 2. Container Principal (Modal Card)
O componente é montado como um grande painel centralizado, encapsulando os formulários e controles.

- **Background & Efeitos:** `bg-[#0a0a0a]` (Dark solid) ou classes equivalentes ao `card-premium` com leve `backdrop-blur-xl`.
- **Bordas (Radius):** `rounded-2xl` no Mobile e `rounded-3xl` no Desktop (`rounded-2xl md:rounded-3xl`).
- **Sombra & Glow:** Sombra difusa e profunda `shadow-[0_0_40px_rgba(0,0,0,0.5)]`.
- **Largura e Layout:** `w-full max-w-2xl relative flex flex-col my-8 max-h-[90vh]`.

## 3. Estrutura de Divisões (Header, Body, Footer)
O modal é estritamente dividido em 3 seções interconectadas com linhas divisórias de opacidade baixa (`border-white/10`).

### 3.1. Header
- **Padding:** Amplo e responsivo (`p-4 md:p-8`).
- **Borda Inferior:** `border-b border-white/10`.
- **Fundo:** Leve variação de brilho `bg-white/5`.
- **Conteúdo:** Títulos flex (`items-center gap-3 md:gap-4`) e botão de fechar (X) utilizando botão padrão de ícone com `hover:bg-white/10` e cantos arredondados (`rounded-md`).

### 3.2. Body (Área de Rolagem)
- **Scroll Personalizado:** Utiliza a classe `custom-scrollbar` para suavizar a rolagem no Y (`overflow-y-auto`).
- **Padding interno:** `p-4 md:p-8`.
- **Gaps e Espaçamentos:** Container usa flexbox ou grid com espaçamentos proporcionais (`space-y-4 md:space-y-6`).
- **Divisórias Internas:** Subseções (como a separação antes do "Ajuste Conteúdo") utilizam `border-t border-white/10 pt-4 md:pt-6 mt-4 md:mt-6`.

### 3.3. Footer Actions
- **Padding e Bordas:** Similar ao Header (`p-4 md:p-8`), mas com linha na parte superior (`border-t border-white/10`).
- **Layout:** Flex row contendo os botões de ação (`flex gap-3 md:gap-4`).

## 4. Tipografia
As fontes aplicadas alinham-se às Globais do Studio:
- **Títulos de Seção (`h4`):** Utilizam `font-title` (Montserrat). Tamanhos adaptáveis: `text-md md:text-base`.
- **Labels (Rótulos de campos):** Texto pequeno, negrito e maiúsculo para leitura limpa (`text-[10px] md:text-xs font-title uppercase tracking-wide`). Altura padronizada `h-[18px]` ou acompanhada de `flex items-center` para simetria horizontal.
- **Corpo e Inputs:** Textos internos usam tamanho responsivo `text-sm md:text-base`. A cor de base para digitação é branca (`text-white`) e a cor de placeholders ou labels passivos é um cinza (`text-gray-400`).

## 5. Elementos de Interação (Campos e Botões)

Rigorosa adesão à regra 7.3 do `style-system.md`: *Padrão de Arredondamento `rounded-md` (6px/8px) para botões e campos de input.*

### 5.1. Inputs e Textareas
- **Estrutura Base:** `w-full p-3 md:p-4 card-bg-light rounded-md`.
- **Bordas (Borders e Focus):** `border border-white/10` passiva. O estado focado remove a seleção padrão do browser (`outline-none`) e ativa um anel de destaque da marca (`focus:ring-0 focus:ring-brand-red/50 focus:border-brand-red`).
- **Textareas Automáticos:** Campos multilinhas ("Título" e "Legenda") têm expansão dinâmica, omitindo barras de rolagem nativas. Possuem altura base flexível (`min-h-[50px]` ou `min-h-[100px]`) com `overflow-hidden` e `resize-none`.

### 5.2. Selects
- Semelhantes aos Inputs, os dropdowns obedecem ao border radius `rounded-md` e incluem estilização especial nos options `[&>option]:bg-[#1a1a1a] [&>option]:text-white` para garantir um visual dark coerente nas caixas nativas.
- Para alinhamento perfeito de caixas dividindo grids de colunas com botões ao lado, os containers usam `flex items-center` mantendo suas alturas originais (ditadas pelos paddings `p-3 md:p-4`).

### 5.3. Botões
- **Botões Iconográficos (ex: + Adicionar):** Devem assumir o formato quadrado simétrico (ex: `aspect-square p-3 md:p-4`) ou paddings reduzidos para encaixar ao lado de inputs. O raio também é `rounded-md`. Ícones internos mantêm escala `w-4 h-4 md:w-5 md:h-5`.
- **Botões de Ação Principal (Call to Action):** Usam background `bg-brand-red/50` com efeito expansivo no hover. Dimensões responsivas de padding (`px-4 py-2 md:px-6 md:py-2.5`). Acompanhados de leve shadow da marca (`shadow-[0_0_10px_rgba(245,72,20,0.3)]`).
- **Botões Secundários/Ações (ex: Cancelar, Gerar Legenda):** Botões glass (`bg-white/5 hover:bg-white/10`) mantendo o mesmo padding e border radius (`rounded-md`).
