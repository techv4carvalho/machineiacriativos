# Design System - Studio V4 (Dashboard)

## 1. Visão Geral
O Design System do Studio V4 adota uma estética **Premium Dark Theme** (Glassmorphism), focado em interfaces escuras com efeitos de desfoque (backdrop-blur), bordas sutis translúcidas, e pontos focais de cores quentes e neon para destacar as interações.

## 2. Cores e Gradientes (Tailwind)

### 2.1 Cores Semânticas
- **Background Principal (`bg-page-bg`):** `#000000`
- **Superfícies (`bg-surface`):** `#252525` (Dark Gray)
- **Destaque em Superfície (`surface-highlight`):** `rgba(255, 255, 255, 0.05)`
- **Bordas Claras (`border-light`):** `rgba(255, 255, 255, 0.1)`
- **Textos (`text-primary` e `text-secondary`):** `#FFFFFF` e `#A3A3A3`

### 2.2 Cores da Marca (Brand)
- **Laranja Vivo / Red (`brand-red`):** `#` (Usado em pontuações de destaque, como o ícone ✦ no título, e como base de composição para gradientes)
- **Laranja V2 (`brand-red`):** `#`
- **Vermelho V2 (`brand-red-dark`):** `#`
- **Laranja Claro (`white`):** ``
- **Ícone Padrão (`color-icon`):** `#`

### 2.3 Gradientes (Backgrounds)
- **`bg-brand-gradient`:** `linear-gradient(135deg, #FF1E00 0%, #000000 100%)`
- **`bg-brand-gradient-admin`:** `linear-gradient(180deg, #7a0808 0%, #660707 100%)`
- **`bg-gradient-gold`:** `linear-gradient(135deg, #cf7d02 0%, #f54814 45%, #000000 100%)`
- **Global radial (Body):** `radial-gradient(circle at center, rgb(37, 37, 37) 0%, rgb(0, 0, 0) 100%)`

## 3. Tipografia

- **Fonte de Títulos (`font-title`):** Montserrat (`var(--font-montserrat)`)
  - *Aplicação:* Cabeçalhos, títulos de widgets e destaques numéricos (h1, h2, h3).
- **Fonte Padrão (`font-sans`):** Poppins (`var(--font-poppins)`)
  - *Aplicação:* Textos de corpo, subtítulos de cartões, parágrafos padrão.

## 4. UI e Layout (Bento Grid)

O dashboard baseia-se em um layout **Bento Grid** fluído e responsivo, variando de 1 a 4 colunas (no Desktop) dependendo do peso de cada informação.

### 4.1 Estrutura do Grid Base
O container que segura o Layout Bento deve ter a seguinte padronização:
```tsx
<div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6 auto-rows-min">
  {/* Componentes agrupados em colunas usando colSpan */}
</div>
```

### 4.2 Componente BentoCard
A estrutura de cada bloco do layout deve ser envelopada pelo componente genérico `<BentoCard>`, que controla o `colSpan` daquele bloco específico no grid:
- **Span 3 (Principal):** `colSpan={3}` (ex: `DashboardLegendasWidget`)
- **Span 2 (Médio):** `colSpan={2}` (ex: `NotesAppWidget`, `ProductionCalendar`)
- **Span 1 (Lateral/Métrica):** `colSpan={1}` (ex: `DashboardMetrics`)

## 5. Classes Base (Globals.css - Components Layer)

As principais classes globais são injetadas diretamente na camada `@layer components` para reutilização prática.

### Cartões / Superfícies
- `.card-premium`: `bg-white/5 backdrop-blur-xl rounded-2xl md:rounded-3xl border border-white/10 overflow-hidden shadow-xl transition-all duration-500`
- `.header-premium`: `bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 md:p-10`
- `.card-dark-glass`: `bg-black/80 border border-white/5 backdrop-blur-md`
- `.card-gray-glass`: `bg-white/5 border border-white/10 backdrop-blur-md`
- `.card-white-glass`: `bg-white/10 border border-white/20 backdrop-blur-xl shadow-lg`

### Botões
- `.btn-premium`: Fundo gradiente principal (`bg-brand-gradient`), texto branco, `rounded-xl`, sombra glow laranja (`shadow-glow-primary`), hover expansivo `scale-[1.02]`.
- `.btn-premium-admin`: Gradiente dark red, texto branco, interativo `scale-[1.02]` sem glow primário.
- `.btn-secondary`: Vidro translúcido `bg-white/10` com borda branca flexível `border-white/20` e `backdrop-blur-md`.

### Componentes de Animação e Efeitos
- `.animate-fade-in`: Fade suave na entrada (`0.4s ease-out`)
- `.animate-slide-up`: Entrada de baixo para cima (`0.5s ease-out`)
- `.animate-scale-in`: Crescimento interno da proporção (`0.3s ease-out`)
- `.shadow-glow-primary`: Laranja glow nas bordas de blocos destacados e botões (`0 0 20px rgba(255, 30, 0, 0.3)`)

## 6. Componentes Identificados no Dashboard

Os seguintes componentes formam a interface atual do `/dashboard` padrão:

1. **`BentoCard`** (`@/components/themeStyle/BentoCard`): Container modular que adapta a exibição ao grid e injeta classes do `card-premium`.
2. **`DashboardLegendasWidget`** (`@/components/themeStyle/DashboardLegendasWidget`): Módulo expansivo.
3. **`DashboardMetrics / GoogleTrendsCard`** (`@/components/themeStyle/GoogleTrendsCard`): Widget lateral de tendências/métricas do Google.
4. **`NotesAppWidget`** (`@/components/themeStyle/NotesAppWidget`): Bloco central com funções de checklist e notas.
5. **`ProductionCalendar`** (`@/components/ui-old/ProductionCalendar`): Calendário extendido ocupando mais colunas.
6. **`HeaderMetrics`** (`@/components/ui-old/HeaderMetrics`): Módulo de dados condensados na área superior direita do layout.

## 7. Diretrizes para Novas Páginas e Views

1. **Containers Principais:** Toda View/Página deve envolver seu conteúdo num encapsulamento que traga respiro (margin/padding) e a devida animação de entrada e z-index:
   ```tsx
   <div className="space-y-6 md:space-y-8 pb-12 animate-fade-in p-2 md:p-6 text-white relative z-10">
     {/* Conteúdo */}
   </div>
   ```
2. **Reaproveitamento Genérico:** Sempre encapsular painéis de dados pelo `<BentoCard>` (ou aplicar as propriedades literais do `.card-premium`) ao invés de criar fundos de borda preta ou gray soltos nas divs.
3. **Padrão de Arredondamento (Border Radius):** 
   - `rounded-md` (6px/8px): Padrão único e obrigatório para Botões, Campos de Input e pequenos Ícones de base.
   - `rounded-2xl` (16px): Cartões internos, Itens de Sidebar e Hover actions.
   - `rounded-3xl` (24px): Estruturas principais de caixas no Bento Grid e grandes modulares.
