# Style Guide & Estrutura: Studio e Editorial Planner

Este documento detalha as padronizações visuais, estrutura de componentes e arquitetura de rotas ajustadas para o ecossistema do **Studio V4** (Editorial Planner e geração de posts).

---

## 1. Rotas e Arquitetura de Páginas

### `/dashboard/editorial/[editorialId]?partnerId=[ID]`
Página principal do **Editorial Planner**. Onde ocorre o gerenciamento visual dos posts criados para uma determinada grade de conteúdo.

**Ajustes de Layout e Regras de Negócio Implementadas:**
- **Layout de Galeria (Grid):** O formato em listas foi substituído por uma grade de cards (semelhante ao feed do Instagram). Container com `max-w-5xl mx-auto` e grid responsivo `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`.
- **Cartões Alinhados e Reduzidos:** Os cartões internos foram fixados numa largura máxima `max-w-xs mx-auto` para manterem uma uniformidade estética centralizada, mesmo em monitores ultrawide.
- **Validação de Quantidade (qnt_post):** A grade valida os posts criados versus a meta do pacote (`qnt_post` do banco de dados). Ela gera automaticamente espaços (slots) tracejados exatamente equivalentes ao número de posts faltantes (`totalSlots - posts.length`).
- **Swap / Reordenação:** Lógica para alteração da ordem dos cards baseada no valor do `qnt_post` do post individual, realizando um "swap" inteligente no banco de dados entre os conteúdos que trocam de lugar.

---

## 2. Componentes Criados e Refatorados

### `src/components/editorial/EditorialGridCards.tsx`
Componente criado para isolar os cards de suporte ao layout do Editorial Planner.
- **`EditorialAddPostCard`**: Substituiu o antigo slot vazio. Um card pontilhado (`border-dashed border-white/10` em tema escuro suave) que representa um slot disponível na grade. Informa a string fixa "SLOT 0X" baseado na posição que falta e serve como gatilho (botão +) para abrir o gerador de texto.
- **`EditorialDraftCard`**: O card que exibe um post que ainda está na etapa de "Sugestão" (apenas tema), com as chamadas de ação "Gerar Post" e "Remover".

### `src/components/editorial/InstagramPostCard.tsx`
Card de apresentação final do Post, imitando a interface do Instagram no feed.
**Estilização Atualizada:**
- Arredondamento clássico com classe `rounded-md` (substituindo radius enormes como 3xl).
- **Remoção de rotas indesejadas:** Ícone de "Editar" removido do cabeçalho para focar as interações nas principais.
- **Campo de Reordenação:** Inclusão de um elemento nativo `<select>` transparente permitindo alterar visual e logicamente a posição/número do post no array da campanha, injetando no state e no banco a nova ordem.

### `src/components/editorial/InstagramPostModal.tsx`
Modal focado na pré-visualização fotográfica e leitura de texto (tela cheia).
- Reproduz exatamente o design do card pequeno, porém adaptado para foco total, com recursos de multi-carrossel integrados, botões de cópia para o clipboard ("Copiar Legenda") e validação de botões baseados no partner.

---

## 3. Padrão Visual Global (Modais)

A interface transitou para um padrão **Premium Dark & Glassmorphism** focado em estética contemporânea e imersiva para o usuário, substituindo fundos inteiramente brancos por transparências.

### `src/components/ui-base/NotificationModal.tsx`
- **Fundo Global**: `bg-[#161616]` (superfície sólida em dark mode).
- **Blur/Glass**: Adição de `backdrop-blur-md` aos overlays.
- **Bordas**: `border border-white/10` criando os efeitos de vidro sem ofuscar a visão.
- **Cores de Texto Mapeadas**: Os cinzas escuros (`text-gray-900`) viraram `text-white`, enquanto textos secundários migraram para `text-gray-400`.

### Modais de Geração (`CreatePostCraft`, `CreateEditorialPostCraft`)
- Alinhamento aos botões premium vermelhos (e suas variações vibrantes), somados aos links que validam a criação referenciando sempre as rotas amarradas ao `partnerId` e ao `editorialId` (Ex: botão final de sucesso redirecionando diretamente para `router.push("/dashboard/editorial/[id]?partnerId=[partnerId]")`).
