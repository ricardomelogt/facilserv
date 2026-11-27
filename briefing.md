# Briefing Executivo — Web-app de Serviços para Empresas

**Status:** Consenso inicial da equipe · **Data:** 24/11/2026 · **Projeto:** `FacilServ` (pasta raiz)
**Nome provisório:** `[Produto]` · **Categoria:** marketplace/operação de serviços com pagamento e fiscal integrados

> Equipe participante: Produto (PM/PO), Negócio (BA/Scrum), Experiência (UX/UI), Arquitetura (Tech Lead), Frontend, Backend/Integrações, QA, DevOps/SRE e Sucesso do Cliente.

---

## 1. Contexto e problema

Empresas de todos os portes contratam serviços externos (tecnologia, design, marketing, reforma, consultoria, serviços locais), mas o fluxo ainda quebra em quatro pontos:

1. **Pedido mal especificado** — escopo, prazo e critérios de aceite ficam informais; retrabalho e disputas são comuns.
2. **Acompanhamento opaco** — cliente não vê marcos, prestador não vê aprovações; o "status" mora no WhatsApp.
3. **Pagamento arriscado e lento** — ou o prestador recebe direto (risco de calote), ou o dinheiro fica retido dias após a aprovação; cliente e freelancer pagam taxas crescentes.
4. **Fiscal desconectado** — nota fiscal é tratada depois, fora da plataforma, com retrabalho contábil e risco de emissão errada.

Nas páginas públicas analisadas dos três concorrentes, **não encontramos uma jornada única e transparente que una pedido → execução → aceite → pagamento → nota fiscal**. Essa é a oportunidade de produto.

---

## 2. Público-alvo e valor por segmento

| Segmento                                    | Persona                                 | Necessidade central                                             | Dor hoje                                                                       | Valor que entregamos                                                                                      |
| ------------------------------------------- | --------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| Pequeno (MEI, micro, autônomo que contrata) | Dono de negócio que faz tudo            | Resolver rápido, preço previsível, nota para deduzir            | Medo de pagar e não receber; burocracia fiscal                                 | Pedido em minutos, preço fechado, Pix com retenção e NFS-e automática                                     |
| Médio (10–200 pessoas)                      | Gestor de Marketing/Operações/TI        | Padronizar contratação de freelancers com orçamento e aprovação | Muitos fornecedores, sem histórico consolidado, notas dispersas                | Painel com centros de custo, aprovadores, SLA e relatório único de notas                                  |
| Grande (corporativo, multiunidade)          | Compras/Procurement + Jurídico + Fiscal | Conformidade, auditoria, controle de acesso, integração com ERP | Onboarding de fornecedor lento, falta de trilha de auditoria e de NF-e correta | KYB, permissões por perfil, API/webhooks, exportação contábil, indIntermed e regras fiscais por município |

**Usuários transversais:** o prestador de serviço (freelancer/PJ/MEI) precisa de proposta simples, recebimento previsível e emissão fiscal sem planilha.

---

## 3. Concorrentes — leitura da equipe

| Plataforma                                               | Modelo                                                                                                                                    | Pontos fortes                                                                                         | Lacuna explorável                                                                                                                                                                         |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [99Freelas](https://www.99freelas.com.br/)               | Vaga → propostas → chat → pagamento retido                                                                                                | Base grande (site declara ~4 mi de freelancers e 147 mil projetos), escrow e liberação após aprovação | Taxa de 5% a 20% (mín. R$ 10) + taxa de pagamento + planos de R$ 54,90–89,90; repasse em até 6 dias úteis no plano free; escopo e nota fiscal fora do fluxo                               |
| [GetNinjas](https://www.getninjas.com.br/)               | Pedido → até 4 orçamentos → negociação direta; modalidade [Preço Fechado](https://www.getninjas.com.br/precofechado) com pagamento retido | Mais de 500 tipos de serviço; agendamento, preço fechado, remarcação e mediação no Preço Fechado      | No modelo clássico o prestador paga moedas pelo contato e recebe direto (sem escrow); risco de calote e custo por lead mesmo sem fechar; NF-e não é etapa do produto                      |
| [Workana](https://www.workana.com/pt/freelancers/brasil) | Projeto → propostas → workroom, foco em remoto/LatAm                                                                                      | Relacionamento recorrente com desconto progressivo; moeda única em USD                                | Comissão de 20%/10%/5% ao prestador + 4,5% de "custo de serviço" ao cliente; limites de propostas no plano gratuito; pagamento/fiscal em etapas separadas e câmbio na composição do preço |

**Síntese competitiva:** os concorrentes são bons em _encontrar_ alguém; fracos em _fechar a operação_. Nenhum transforma a entrega em um objeto rastreável com pagamento liberado por evento e documento fiscal emitido no mesmo ato.

---

## 4. Posicionamento e diferenciais (o "por que somos melhores")

**Proposta de valor:** _"Do pedido à nota fiscal, em um único fluxo auditável."_

Diferenciais prioritários (P0) — entregáveis no MVP:

1. **Pedido com escopo executável:** template por categoria com descrição, marcos, critérios de aceite, anexos, prazo e orçamento. O pedido já nasce como contrato operacional.
2. **Entrega com marcos e aceite com prazo:** checklist de entregáveis, evidências anexadas, aprovação em um clique e **autoaceite** após SLA configurável; disputa com mediação e registro de decisão.
3. **Pagamento seguro e rápido:** valor retido em conta de garantia (escrow) desde a contratação, **split automático** (prestador + comissão da plataforma) e liberação por evento de aceite. Pix como via principal; boleto e cartão como alternativas. Meta: prestador liquidado no mesmo dia útil do aceite (Pix).
4. **Nota fiscal como etapa do pedido:** NFS-e do prestador e NFS-e da comissão da plataforma geradas a partir do evento de pagamento, com tratamento de rejeição, cancelamento e reenvio. Campos de intermediador (`indIntermed`/`infIntermed`) e regras por município previstos desde o desenho.
5. **Transparência radical de custo:** sem moedas, sem taxa de "turbinar", sem surpresa. A comissão é exibida antes da confirmação, com o líquido do prestador e o total do contratante lado a lado.
6. **Gestão para empresa:** multi-usuário, centros de custo, limites de aprovação, histórico por prestador e exportação contábil (CSV/API).
7. **Confiança verificável:** KYC/KYB, avaliações só de pedidos concluídos, selo de SLA cumprido e garantia de reexecução/reembolso.

Diferenciais de fase 2 (P1): catálogo com preço fechado por serviço recorrente, contratos anuais com múltiplos marcos, integração via API/ERP, seguro de entrega e painel de benchmark de preços por região/categoria.

---

## 5. Fluxo ponta a ponta (happy path)

1. Empresa cadastra CNPJ, define centro de custo e convida aprovadores.
2. Prestador completa perfil com CPF/CNPJ, dados bancários, inscrição municipal e regime tributário.
3. Empresa cria pedido a partir de template: escopo, marcos, prazo, orçamento e critérios de aceite.
4. Plataforma ranqueia candidatos por aderência, reputação, disponibilidade e SLA; empresa escolhe e envia proposta/projeto.
5. Empresa confirma o pedido; pagamento é capturado e **retido** (escrow). Comissão já calculada e exibida.
6. Prestador executa; cada marco é enviado com evidência e aparece no painel da empresa em tempo real.
7. Empresa aprova (ou deixa o autoaceite vencer). Status muda para `APROVADO`.
8. Evento `DELIVERY_ACCEPTED` dispara: liberação do pagamento ao prestador, split da comissão e solicitação de emissão fiscal.
9. Plataforma acompanha webhooks de liquidação e de autorização da nota; cliente e prestador recebem o DANFE/NFS-e por e-mail e no histórico do pedido.
10. Pedido é fechado com nota, comprovante, avaliações e trilha de auditoria; dados ficam disponíveis para exportação contábil.

**Estados do pedido:** `RASCUNHO → PUBLICADO → PROPOSTA → CONTRATADO → PAGO_RETIDO → EM_EXECUCAO → EM_ACEITE → DISPUTA → APROVADO → PAGO_LIQUIDADO → NOTA_EMITIDA → CONCLUIDO` (com `CANCELADO/ESTORNADO` como saídas controladas).

---

## 6. Requisitos funcionalmente agrupados (épicos)

| ID  | Épico                                         | Prioridade | Critério de aceite resumido                                                                     |
| --- | --------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------- |
| E1  | Identidade e verificação (KYC/KYB, PF/PJ/MEI) | P0         | Cadastro valida CPF/CNPJ, perfis e permissões, além de dados fiscais mínimos antes de contratar |
| E2  | Catálogo e criação de pedido                  | P0         | Template gera marcos e critérios de aceite obrigatórios; anexos versionados                     |
| E3  | Matching e propostas                          | P0         | Empresa recebe candidatos ranqueados com motivo do ranking; sem limite oculto de contatos       |
| E4  | Execução, marcos e aceite                     | P0         | Cada marco tem evidência, histórico e aprovação com autoaceite configurável                     |
| E5  | Pagamento com escrow e split                  | P0         | Retido na contratação; liberado só por aceite; split e estorno idempotentes e auditáveis        |
| E6  | Emissão fiscal integrada                      | P0         | NFS-e/NF-e autorizada ou rejeitada com status no pedido; reenvio e cancelamento rastreados      |
| E7  | Painel da empresa e permissões                | P1         | Centro de custo, aprovador, limites e exportação contábil                                       |
| E8  | Disputa, garantia e mediação                  | P1         | Prazo, evidências, decisão registrada e desfecho financeiro automático                          |
| E9  | Integrações (API/webhooks/ERP)                | P1         | Eventos assinados, retry e idempotência; exportação de notas e pagamentos                       |
| E10 | Avaliações e reputação                        | P1         | Só pedidos concluídos podem ser avaliados; nota por SLA e qualidade                             |

---

## 7. Decisões técnicas e operacionais recomendadas

- **Arquitetura:** monorepo com frontend web responsivo, backend em serviços por domínio (`orders`, `payments`, `billing`, `identity`, `notifications`) e barramento de eventos. `Outbox` + `idempotency-key` para garantir que um aceite gere **uma** liberação e **uma** nota.
- **Pagamentos:** MVP com PSP que ofereça conta de garantia/escrow, split nativo e API de NFS-e — opções avaliadas: [Asaas](https://docs.asaas.com/docs/checkout-com-split-de-pagamento) (split + NFS-e via API) e [Pagar.me](https://docs.pagar.me/v3/docs/overview-marketplace) com [NFe.io](https://docs.pagar.me/docs/nfeio) (split + NFS-e). Decisão final depende de tarifas, regime de credenciamento e requisitos regulatórios (ver ADR-001).
- **Fiscal:** modelo "prestador emite a nota do serviço; plataforma emite a nota da comissão". Validar regras de município, MEI/Simples Nacional e retenções com contabilidade antes do MVP. Nunca reutilizar certificado ou dados fiscais entre ambientes.
- **Segurança/LGPD:** dados de pagamento tokenizados no PSP (nunca armazenar PAN/CVV), criptografia em repouso, RBAC, trilha de auditoria imutável, política de retenção e fluxo de titular (acesso/exclusão).
- **Observabilidade:** correlation-id por pedido do clique até a nota, logs estruturados, métricas de estado do pedido, alertas para webhooks falhos, notas rejeitadas e split divergente.
- **Qualidade (QA):** testes unitários de cálculo de comissão e imposto; contrato com PSP e fiscalizadora; E2E dos 10 passos; cenários de disputa, estorno, rejeição de NFS-e, autoaceite e duplo clique; testes de carga no pico de propostas; acessibilidade WCAG 2.2 AA e testes de segurança (OWASP).
- **DevOps/SRE:** CI com build+testes+scan, ambientes `dev/homolog/prod`, sandbox financeiro obrigatório no pipeline, feature flags, deploy incremental, backup criptografado, runbook de "pagamento retido sem liberação" e "nota rejeitada".
- **Sucesso do Cliente:** onboarding assistido para os primeiros 3 pedidos, playbook de migração de fornecedores, suporte com SLA e pesquisas de NPS após o fechamento.

---

## 8. Métricas de sucesso (OKRs iniciais)

- **Tempo médio pedido → contratação:** ≤ 1 dia útil.
- **Tempo aceite → dinheiro na conta do prestador:** ≤ 1 dia útil (Pix).
- **Tempo pagamento → nota autorizada:** ≥ 95% em até 1 dia útil; 0 nota sem rastreio.
- **Taxa de pedidos com disputa:** < 5%.
- **Custo explícito:** 100% dos pedidos exibem total do cliente e líquido do prestador antes da confirmação.
- **NPS:** ≥ 40 após 90 dias; **GMV** e **receita por pedido** acompanhados por segmento (pequeno/médio/grande).

---

## 9. Riscos e perguntas em aberto (decisões antes do código)

| #   | Pergunta                                                                                       | Responsável          | Impacto                             |
| --- | ---------------------------------------------------------------------------------------------- | -------------------- | ----------------------------------- |
| Q1  | Modelo de receita: comissão por pedido, assinatura por empresa ou híbrido?                     | Produto/Finanças     | Define precificação e split         |
| Q2  | Quem emite a NFS-e da comissão e como tratar MEI/Simples e retenções?                          | Fiscal/Contabilidade | Bloqueia E6                         |
| Q3  | Categoria e região do MVP: serviços digitais ou locais? Uma cidade ou nacional?                | Produto              | Define catálogo e regras municipais |
| Q4  | Operar escrow exige licenciamento/PSP parceiro; qual arranjo jurídico?                         | Jurídico/Tech Lead   | Bloqueia E5                         |
| Q5  | Autoaceite: 24h, 48h ou por categoria?                                                         | Produto/Jurídico     | Define risco de disputa             |
| Q6  | Permitir contratação direta entre as partes? Como evitar desintermediação sem punir o usuário? | Produto/Negócio      | Define retenção de receita          |

**Decisões registradas até agora:** (D1) fluxo de pagamento com retenção é requisito P0; (D2) nota fiscal é etapa obrigatória do pedido, não serviço opcional; (D3) custo será exibido de forma transparente, sem moedas ou "turbinação".

---

## 10. Roadmap proposto

- **Fase 0 — Descoberta (2–3 semanas):** responder Q1–Q6, ADRs de pagamento/fiscal, protótipo validado com 5 empresas (1 pequena, 2 médias, 2 grandes) e 5 prestadores.
- **Fase 1 — MVP (P0):** E1–E6 em uma categoria piloto, Pix com escrow, split, NFS-e e painelinho de pedidos.
- **Fase 2 — Gestão (P1):** E7–E10, exportação contábil, mediação e SLA contratual.
- **Fase 3 — Escala:** catálogo de preço fechado, API pública, multi-região, seguro e benchmark de preços.

---

## 11. Fontes consultadas (24/11/2026)

- [99Freelas — home](https://www.99freelas.com.br/) e [Como funciona / taxas](https://www.99freelas.com.br/como-funciona)
- [GetNinjas — home](https://www.getninjas.com.br/) e [Preço Fechado](https://www.getninjas.com.br/precofechado)
- [Workana — Freelancers no Brasil](https://www.workana.com/pt/freelancers/brasil) e [central de ajuda — comissão](https://help.workana.com/hc/pt/articles/360041235874-Como-%C3%A9-calculada-a-comiss%C3%A3o-na-Workana)
- [Pagar.me — visão geral de marketplace](https://docs.pagar.me/v3/docs/overview-marketplace), [split](https://docs.pagar.me/docs/pedidos-com-split) e [integração NFe.io](https://docs.pagar.me/docs/nfeio)
- [Asaas — split de pagamento](https://central.ajuda.asaas.com/hc/pt-br/articles/32108475474331-Split-de-Pagamento) e [notas fiscais via API](https://docs.asaas.com/docs/notas-fiscais)
- [NFE.io — API de nota fiscal para marketplaces](https://nfe.io/blog/integracao/api-de-nota-fiscal-para-marketplaces-como-gerenciar-multiplos-emissores-e-split-de-pagamento/)

> Valores de taxas e prazos são públicos e podem mudar; confirmar nas páginas oficiais no momento da decisão de precificação.
