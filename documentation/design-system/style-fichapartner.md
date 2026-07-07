# Padrão de Estilo: Ficha Partner (Ficha Cliente)

Este documento descreve os padrões visuais e de componentes a serem seguidos nas guias e painéis que compõem a "Ficha Cliente" (Ficha Partner) no Studio V4.

## 1. Estrutura Principal (Cards)

Todos os grandes blocos de conteúdo e formulários devem estar envelopados no padrão principal de "glassmorphism escuro":

- **Container Pai:** Utilizar a classe `card-dark-glass`.
- **Bordas e Espaçamento:** `rounded-2xl md:rounded-3xl p-6 md:p-8`.
- **Exemplo base:**
  ```jsx
  <div className="card-dark-glass rounded-2xl md:rounded-3xl p-6 md:p-8">
    {/* Conteúdo da guia */}
  </div>
  ```

## 2. Cabeçalhos de Página / Guia Principal

Toda aba deve possuir um cabeçalho global introduzindo do que se trata, utilizando o componente `ModalTitle` (que já aplica o layout de título padronizado do topo).

## 3. Subcabeçalhos de Seções Internas

As seções internas do card devem ter um cabeçalho unificado contendo ícone e texto explicativo, com um fundo de destaque para o ícone.

- **Ícone:** O ícone (ex: do pacote `lucide-react`) fica contido num box escuro:
  ```jsx
  <div className="w-10 h-10 rounded-xl bg-[#151515] border border-white/5 flex items-center justify-center flex-shrink-0 shadow-inner">
    <IconeDaSecao className="w-5 h-5 text-brand-red" />
  </div>
  ```
- **Títulos:**
  - **Título (h4):** `text-base font-title font-semibold text-white`
  - **Subtítulo (p):** `text-[10px] md:text-xs font-sans text-gray-400 mt-0.5`
- **Exemplo de Header de Seção Completo:**
  ```jsx
  <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
    <div className="w-10 h-10 rounded-xl bg-[#151515] border border-white/5 flex items-center justify-center flex-shrink-0 shadow-inner">
       {/* Ícone */}
    </div>
    <div>
      <h4 className="text-base font-title font-semibold text-white">Nome da Seção</h4>
      <p className="text-[10px] md:text-xs font-sans text-gray-400 mt-0.5">Descrição da seção.</p>
    </div>
  </div>
  ```

## 4. Campos de Formulário

Os inputs devem obrigatoriamente utilizar os componentes premium já existentes:
- `<PremiumInput />`
- `<PremiumSelect />`
- Mantenha espaçamento consistente usando grids, como `grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6`.

## 5. Sidebar de Perfil (ProfileSidebar)

A barra lateral de perfil foi padronizada para ter um design mais "flat" e limpo, focado na informação e legibilidade:
- **Títulos/Labels:** Texto em `font-semibold`, caixa alta, tamanho `text-[10px]`, cor `text-gray-400`.
- **Valores/Dados:** Fonte limpa (`font-sans`), tamanho reduzido `text-[11px] md:text-xs` para evitar quebras de linha indesejadas, cor `text-gray-300`.
- **Ícones Laterais de Lista:** Ícones em cinza neutro (`text-gray-400`), tamanho da caixa `w-8 h-8`, tamanho do ícone `w-4 h-4`.
- **Ícones de Redes Sociais:**
  - Sem uso de sombras de grande elevação.
  - Tamanho menor (`w-8 h-8 rounded-md`).
  - Estado normal inativo, acendendo bordas e leves fundos no `:hover`.

## 6. Identificadores de Abas (Tab IDs)

As URLs e roteamentos foram normalizados para:
- `tab=about` (Sobre)
- `tab=briefing` (Briefing)
- `tab=style` (Style)
- `tab=content` (Conteúdo)

> **Nota:** Certifique-se de manter esta consistência em novas abas. Sempre envolva todo o conteúdo com o layout unificado e use os cabeçalhos para manter a arquitetura visual intacta.
