# Decisões de Produto e Arquitetura — FacilServ (protótipo MVP)

## Escopo do protótipo (Fase 0 / MVP P0)
Aplicação frontend única, HTML + CSS + JavaScript moderno (ES modules), dados em `localStorage`. Sem backend. Objetivo: validar o fluxo ponta a ponta do briefing (pedido → execução → aceite → pagamento escrow → nota fiscal) com usuários.

## Decisões registradas

### D1 — Fluxo de pagamento com retenção é P0 (do briefing)
- Simulado no protótipo: ao criar o pedido, o valor fica "retido"; ao aprovar, é liberado com split (prestador + comissão da plataforma) e emissão de notas fiscais.
- Comissão fixa de 10% exibida com transparência antes da confirmação (total cliente vs líquido prestador).

### D2 — Nota fiscal é etapa obrigatória do pedido
- Ao liberar o pagamento, o protótipo gera duas notas: NFS-e do prestador (valor líquido) e NFS-e da comissão da plataforma. Status "AUTORIZADA" no histórico do pedido.

### D3 — Custo exibido de forma transparente
- Sem moedas, sem "turbinar". Comissão, líquido do prestador e total do cliente são mostrados lado a lado no cartão de ações do pedido.

### D4 — Design mobile-first, moderno e user-friendly
- CSS mobile-first (breakpoints em 480px / 640px / 1024px).
- Paleta: indigo como marca, neutros suaves, semânticas (sucesso/perigo/aviso).
- Componentes: drawer de navegação, cards, badges de estado, fluxo de etapas visível, toast de feedback, modal de confirmação.
- Acessibilidade básica: link "pular para o conteúdo", `aria-label`, `aria-expanded`, foco visível.
- **Largura fixa em desktop:** conteúdo centralizado com `max-width: 1200px` (variável `--container-max`), formulários e painéis em `narrow` (720px) quando apropriado.

### D5 — Ponto de entrada = landing page de marketing (não painel direto)
- Primeira rota é `home`, uma landing page com hero, proposta de valor, 3 etapas visuais, 4 diferenciais (features) e CTA principal "Criar meu primeiro pedido".
- Elementos do painel (criar pedido, chip do usuário) ficam ocultos na home (`hide-on-home` / `show-on-home`).
- O objetivo é receber visitantes que nunca viram o site: comunicar o valor, explicar o fluxo e convidar a criar o primeiro pedido. Após criar/convidar, entra-se no painel de uso.

### D5 — Behavior-Driven Development
- Runner BDD leve (`js/bdd.js`) com `Given/When/Then`.
- 4 features mapeadas aos épicos do briefing:
  - `user-auth.feature.js` → E1 Identidade
  - `order-create.feature.js` → E2 Criação de pedido
  - `order-execution.feature.js` → E4 Marcos e aceite
  - `payment-fiscal.feature.js` → E5 Escrow/split + E6 Nota fiscal
- Scenarios executados contra o `localStorage` (isolados por execução via `localStorage.clear()` + reseed).

### D6 — Armazenamento
- `localStorage` com chaves prefixadas `fs_*`: usuários, pedidos, prestadores, marcos, pagamentos, notas fiscais.
- Dados seed (usuários demo e prestadores) criados automaticamente na primeira execução.

### D8 — Correções de interface (auditoria pós-lançamento)
- **Botão "Como funciona"**: passou a abrir uma página dedicada (`#how`) com todas as etapas (ver D10).
- **Visibilidade condicional (home vs painel)**: removido `!important` dos seletores `.hide-on-home` / `.show-on-home` para que o controle via `el.style.display` no JS funcione corretamente. Elementos de painel (criar pedido, chip do usuário) ficam ocultos na home; CTA "Começar grátis" aparece apenas na home.
- **Largura fixa em desktop**: conteúdo centralizado com `max-width: 1200px`; drawer vira menu horizontal em telas ≥ 640px; `page-header` mantém direção de coluna para não quebrar título/subtítulo/botão.
- **Prefixo "R$" no orçamento**: campo de orçamento agora tem `position: relative` para o prefixo absoluto ficar alinhado ao input.
- **Router**: `navigate()` não faz `pushState` se o hash já está correto, evitando loop de `hashchange`.
- **Template literal corrigido**: lista de pedidos exibia `#{o.id.slice(-4)}` literal; agora exibe corretamente `#xxxx`.

### D9 — Ajuda contextual nos inputs
- Cada campo de formulário relevante tem um ícone `?` (`<button class="help-icon" data-tip="...">`) ao lado do título.
- Tooltip acessível (hover/foco) explicando o que o campo significa/requer. Implementado em CSS puro (sem dependências).
- Aplicado em: criar pedido (categoria, título, escopo, orçamento, prazo) e perfil KYC do prestador (documento, inscrição, regime, banco, e-mail).

### D10 — Página "Como funciona" detalhada
- Além do resumo na home, existe a rota `#how` com a timeline das 10 etapas do briefing (cadastro → KYC → pedido → matching → escrow → execução → aceite → split → nota fiscal → auditoria).
- CTA no fim da página para "Criar pedido (empresa)" ou entrar na "Área do prestador".

### D11 — Área do prestador de serviço
- Rotas: `#provider-dashboard`, `#opportunities`, `#my-jobs`, `#earnings`, `#fiscal`, `#provider-profile`.
- **Painel**: trabalhos ativos, propostas enviadas, total recebido, concluídos.
- **Oportunidades**: pedidos abertos com filtro por categoria e envio de proposta (bloqueado sem KYC completo).
- **Meus trabalhos**: entregar marcos com evidência → pedido vai para `EM_ACEITE` quando todos entregues.
- **Ganhos**: recebimentos liberados (split do prestador) com total.
- **Notas fiscais**: NFS-e emitidas (status/autorização).
- **Perfil KYC**: documento, inscrição municipal, regime tributário, banco/PIX, e-mail — define `kycComplete`.
- **Navegação por papel**: o drawer mostra links de empresa ou de prestador conforme `user.role`. Botão "Modo empresa/prestador" no header e entrada "Sou prestador" na home (login demo como `u2`).
- Novas features BDD: `provider-onboarding`, `provider-proposal`, `provider-execution` (E1, E3, E4).

### D12 — BDD executável e testável (QA)
- O runner (`js/bdd.js`) agora suporta callback inline em `given/when/then` (antes só buscava passos registrados por nome — as asserções nunca rodavam).
- Passos centralizados em `js/bdd-steps.js` (módulo puro, sem DOM), permitindo execução em Node.
- Feature files importam `storage` e `assert` explicitamente.
- Teste automatizado: `node test/bdd.test.mjs` executa as 7 features (14 scenarios) contra um mock de `localStorage` e falha o processo se algo não passar. Resultado atual: **14/14**.

### D13 — Arquitetura da informação da navegação (dropdowns por domínio)
- Backup completo do projeto feito antes da mudança (`facilserv-backups/facilserv-<timestamp>`).
- Hierarquia em 2 níveis: **hubs de 1º nível** (Painel, Operação/Trabalhos, Financeiro, Conta) + **dropdowns** com páginas correlatas do mesmo domínio.
- Empresa: Painel (direto) · Operação → Meus pedidos, Prestadores · Conta → Meu perfil, Como funciona, Especificações (BDD).
- Prestador: Painel (direto) · Trabalhos → Oportunidades, Meus trabalhos · Financeiro → Ganhos, Notas fiscais · Conta → Meu perfil, Como funciona, Especificações (BDD).
- **Critério de UX aplicado (não agrupar tudo):** "Criar pedido" é ação de alta frequência e permanece como **CTA contextual no header**, não entra no dropdown "Operação" — ainda que seja correlata a "Meus pedidos". "Início" (landing pública) não aparece no menu do app logado. "Especificações (BDD)" é ferramenta de QA, mantida em Conta de forma discreta.
- Dropdowns funcionam por clique (acessível por teclado), abertura exclusiva, fechamento ao clicar fora/rota/Escape; no desktop são flutuantes, no mobile são accordion inline.
- Config centralizada em `js/nav.js` (`buildMenu()` retorna a árvore com estados `current`).

### D14 — Mockup de dados de amostra ampliado (163 registros / 11 domínios)
- Referência de riqueza: listagens de marketplace (URL do Mercado Livre enviada pelo usuário). O site bloqueou o scraping, então o padrão foi **reinterpretado para serviços**: título, preço e preço anterior, parcelas, vendedor, reputação, localização, badges, vendas e destaques.
- Novo módulo `js/mock-data.js`, determinístico e com builders que retornam objetos novos a cada seed (evita estado compartilhado nos testes BDD).
- Volumes: 8 usuários, 12 prestadores, 28 pedidos (todos os 14 estados do briefing), 24 propostas, 22 pagamentos, 18 notas fiscais, 12 itens de catálogo, 10 avaliações, 5 centros de custo, 16 eventos de auditoria, 8 notificações.
- Novas entidades no storage: `costCenters`, `catalog`, `reviews`, `auditTrail`, `notifications`.
- Nova view **Catálogo** (`#catalog`) com cards ricos e filtro por categoria; "Pedido sob medida" continua disponível como CTA (ação ≠ navegação).
- Listagem de **Prestadores** enriquecida com reputação, SLA, skills, recontratação e portfólio em modal.
- Página BDD exibe contadores do dataset para transparência/QA.
- IDs usados pelos cenários BDD (`ord_op1`, `ord_exec`, `ord_pay`, etc.) foram preservados; nenhuma proposta de seed usa `providerId = u2`, mantendo o cenário do prestador isolado.

### D15 — Concorrência, busca e CTA do catálogo
- Prestadores: 12 → **24** e catálogo: 12 → **24** serviços. Cada serviço原有 ganhou um **concorrente direto** (`cat13`–`cat24` / `p13`–`p24`) reaproveitando a mesma estrutura semântica, com sinônimos e preços dentro da média da categoria (ex.: landing page R$ 3.590 vs R$ 3.690; MEI R$ 590 vs R$ 620). Badge "Alternativa" identifica o concorrente.
- Avaliações verificadas: 10 → **30** (acrescidas para cobrir o catálogo ampliado). Total do dataset: **207 registros**.
- **Barra de pesquisa** no catálogo: busca em título, descrição, prestador, categoria, localização e highlights, com debounce de 180ms, botão limpar e contador de resultados (`aria-live`).
- **CTA "Pedido sob medida"** reposicionado para a toolbar do catálogo, ao lado da busca — antes ficava no cabeçalho da página e competia com o título. Agora fica no contexto onde o usuário decide entre buscar um serviço pronto ou criar um pedido customizado.
- Decisão de UX: o CTA do header (`getPrimaryAction`) continua exibindo "Pedido sob medida" quando o usuário está no catálogo, mantendo coerência sem duplicar botões dentro da página.

### D16 — Correção da página de prestadores + integridade de catálogo
- **Causa da página vazia:** navegadores com `localStorage` de versões anteriores tinham prestadores antigos (apenas 3 campos), e `p.badges.map()` lançava erro no render. Corrigido com **versionamento do seed** (`fs_seed_version = 3`): se a versão mudou, dados mock antigos são descartados e reseedados.
- `renderProviders` agora é **defensivo** (`badges`, `skills`, `portfolio` com fallback) e exibe quantos serviços cada prestador oferece; o modal listar os serviços vinculados.
- Dataset ampliado: prestadores 24 → **36**, catálogo 24 → **60** (variações derivadas com mesmo sentido e preço próximo à média), avaliações 30 → **48**.
- **Regra de negócio explícita:** nenhum serviço pode ser oferecido sem prestador vinculado. `getCatalog()` filtra órfãos, `addCatalogItem()` lança erro se `providerId` não existe e `catalogIntegrity()` expõe `total/valid/orphans`.
- Nova feature BDD `catalog-integrity.feature.js` (2 cenários) — total: **16 cenários**.
- Corrigido bug de derivação (`return [` → `const base = [` e IDs de origem `cat13`–`cat24`), que silenciosamente mantinha 24/24.

### D17 — Integração Supabase (persistência remota com fallback local)
- Projeto Supabase fornecido pelo usuário: URL configurada em `js/supabase.js` junto da **publishable key** (pública por design; segurança real depende de RLS).
- Teste de conectividade: a key é aceita, mas as tabelas ainda não existiam (404 em `/rest/v1/providers`). Criado `supabase/schema.sql` com a tabela `fs_state (key, data jsonb, updated_at)` + RLS para `anon` + Realtime.
- **Arquitetura híbrida:** `localStorage` permanece como cache síncrono (toda a app é síncrona) e `js/supabase.js` faz:
  - `pull()` no boot (remoto → local),
  - `push()` debounced (400ms) a cada `_set()` do storage (local → remoto),
  - `forceSync()`Manual via botão "Sincronizar agora" na página BDD.
- `storage.js` expõe `setSyncHandler()`, `readRaw()`, `getSyncableKeys()` e `applyRemote()`; a sessão local (`fs_current_user`) e a versão do seed **não** são sincronizadas.
- Se o schema não existir ou a rede falhar, a app continua 100% offline; o indicador no header mostra `Local / Conectando / Sincronizando / Sincronizado / Offline`.
- Cliente carregado via `esm.sh` (sem build), com import dinâmico para não quebrar os testes Node (que seguem 16/16).
- **Passo obrigatório:** executar `supabase/schema.sql` no SQL Editor do Supabase antes de usar a sincronização. Em produção, trocar as policies `anon` por RLS baseado em `auth.uid()` e dividir `fs_state` em tabelas por domínio.

## Como executar
1. Abrir a pasta `facilserv`.
2. Servir via HTTP (obrigatório para ES modules e `localStorage`):
   - `python -m http.server 5173` (ou qualquer servidor estático)
3. Acessar `http://localhost:5173/`.
4. **Supabase:** executar `supabase/schema.sql` no SQL Editor do projeto (cria `fs_state` + RLS). sem isso, a app roda offline.
5. Na seção "Specificações (BDD)", clicar em "Executar todos os scenarios" para validar no navegador e em "Sincronizar agora" para enviar o estado ao Supabase.
6. Teste automatizado em Node: `node test/bdd.test.mjs`.

## Deploy (Vercel)
- Site 100% estático: `index.html` na raiz, sem etapa de build.
- `vercel.json`: `cleanUrls`, `trailingSlash: false` e headers de segurança.
- `package.json` inclui `npm run dev` (servidor local) e `npm test` (BDD em Node).
- Na Vercel: **Add New → Project → Import Git Repository → Framework: Other → Deploy** (detecção automática de site estático).
- A `SUPABASE_URL` e a publishable key estão em `js/supabase.js` (públicas por design). Nunca adicionar `service_role` ao frontend.
- O roteamento é por hash (`#home`, `#dashboard`...), então **não** é preciso rewrite de SPA no `vercel.json`.
- Antes do deploy, executar `supabase/schema.sql` no SQL Editor para criar `fs_state`.

## Limitações do protótipo
- Dados persistem apenas no navegador (localStorage); não sobrevivem à limpeza de dados do site.
- Pagamento e nota fiscal são simulados (sem PSP real).
- Autenticação é simplificada (login por e-mail ou modo convidado).
