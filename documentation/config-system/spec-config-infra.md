# Configuração de Banco de Dados e Otimização de Queries

Esta documentação tem o objetivo de detalhar o padrão de arquitetura aplicado no Firebase (Firestore) para lidar de forma inteligente, econômica e ultra rápida com consultas de listagem e agrupamentos (como os Cards Mensais no Studio), evitando onerar o banco com *reads* simultâneos excessivos.

## 1. O Problema das Consultas de Agrupamento

Tradicionalmente, para sabermos a quantidade de projetos gerados em um mês, precisaríamos fazer uma requisição que trouxesse todos os projetos de um cliente (ex: `getProjectsByPartner`) ou fazer diversas consultas usando `getCountFromServer()`.

- **Custo:** Se um cliente tem 100 projetos gerados, o sistema faria 100 reads apenas para montar a listagem de pastas (Virtual Folders).
- **Escala:** Para sistemas SaaS com centenas de clientes e milhares de projetos gerados por mês, esse comportamento causaria picos de uso abusivo nas cotas gratuitas do Firebase e lentidão na interface.

## 2. A Solução: Cache de Contagem no Parent Document (Contagem +1)

A abordagem escolhida para resolver este gargalo e evitar totalmente as requisições simultâneas durante a renderização inicial é a **Contagem via `increment()` no documento pai (`partners`)**.

### Como Funciona:
Ao invés de contar *depois* via consultas, o sistema atualiza a contagem *durante* a criação do projeto.

1. **Geração do Projeto**: O usuário passa pela esteira de conteúdo e aprova a geração do cronograma.
2. **Escrita no Firestore (`createProject`)**: Além de criar o documento dentro de `partners/{id}/projects`, enviamos simultaneamente um `updateDoc` para o documento do parceiro.
3. **Uso do `increment`**: Utilizamos a função atômica `increment(1)` do Firestore para criar ou somar o valor no campo de metadados correspondente àquele mês.

```typescript
// Exemplo aplicado em studioService.ts -> createProject
const now = new Date();
const monthKey = `${String(now.getMonth() + 1).padStart(2, '0')}-${now.getFullYear()}`; // ex: "06-2026"

const partnerRef = doc(db, 'partners', partnerId);
await updateDoc(partnerRef, {
  [`monthlyFolderCounts.${monthKey}`]: increment(1)
});
```

### O Resultado no Firestore
O documento do cliente (em `/partners`) passa a armazenar esse objeto cacheado:
```json
{
  "nome_empresa": "DevTech",
  "monthlyFolderCounts": {
    "06-2026": 12,
    "07-2026": 4
  }
}
```

## 3. Benefícios Práticos (Virtual Folders no Studio)

Como o Studio Dashboard já faz o carregamento da lista de clientes (`partners`) na barra lateral lateral (*SidebarProjects*), nós **automaticamente já carregamos a variável `monthlyFolderCounts` de cada um deles de graça**.

1. **Zero Queries Adicionais**: Quando o usuário clica no cliente para ver os conteúdos gerados, a página (`/dashboard/studio`) não faz *absolutamente nenhuma requisição* adicional para listar as pastas.
2. **Renderização Imediata**: As pastas mensais (ex: "Junho 2026" com "12 PROJETOS") são extraídas das chaves locais (`selectedPartner.monthlyFolderCounts`).
3. **Redução de Custos**: Ao adotar esse padrão, você corta drasticamente (cerca de 95% ou mais) os reads de visualização de bibliotecas.

## 4. Manual de Instrução para Novos Módulos

Sempre que precisar criar recursos onde a UI precisa exibir listagens categorizadas (como pastas de clientes, pastas de posts por mês, etc), **siga este manual e evite `getDocs()` para contagem:**

1. **Identifique a entidade "Pai"**: Geralmente é o `partner`, o `user`, ou a coleção raiz de uma funcionalidade.
2. **Determine a chave do agrupamento**: (Mês, Ano, Status, etc). Formate-a de maneira concisa (ex: `06-2026`).
3. **Adicione o Counter na Escrita**: No momento da inserção (`addDoc`), inclua um disparo paralelo atualizando o documento Pai com `increment(1)` no campo respectivo (ex: `stats.statusPending: increment(1)`).
4. **Adicione o Decréscimo na Exclusão (Opcional)**: Se o módulo permitir apagar registros, garanta que o serviço de exclusão (`deleteDoc`) chame `increment(-1)`.
5. **Integre na Interface**: Use o estado do objeto Pai no frontend, garantindo UI fluída sem *loading* simultâneo. Fallbacks lógicos devem ser mantidos apenas para dar suporte a registros antigos que foram criados antes da implementação do contador.
