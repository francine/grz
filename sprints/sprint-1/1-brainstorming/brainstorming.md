# Brainstorming — GRZ (Gestão Risco Zero) — Sprint 1

## Contexto

GRZ é uma plataforma SaaS de presença digital unificada. O objetivo é permitir que profissionais liberais, agências e criadores de conteúdo conectem suas contas das principais plataformas digitais e vejam, num único lugar, todas as métricas que importam para crescer online.

**Referência visual**: protótipo em https://fabio-ia-app.netlify.app — design escuro (#080d19), sidebar com gradiente roxo-ciano, tipografia Inter.

**Referência de produto**: https://app.gbpcheck.com (GBP Check, focado em Google Meu Negócio) — o GRZ cobre múltiplos canais além deste.

**Entrega esperada**: aplicação web completa, funcional, integrada com APIs reais, modo demonstração, conformidade LGPD, pronta para produção com múltiplos usuários simultâneos.

**Módulos especificados** (14):
Dashboard Geral, Radar de Presença, Google Meu Negócio, Instagram, YouTube, Tráfego Pago, Atendimento IA, WhatsApp Bot, Gerador de Ideias, Pesquisa Viral, Calendário de Conteúdo, Sistema de Habilidades, Relatórios, Conexões Externas.

---

## Funcionalidades Mapeadas (código existente)

Repositório **vazio**. Nenhuma funcionalidade implementada. Ponto de partida do zero.

---

## Lacunas e Oportunidades

### Lacuna 1 — Ausência total de implementação
O repo está vazio. Antes de qualquer módulo de negócio, é preciso estabelecer a stack, o scaffold do projeto, o pipeline CI/CD básico e a estrutura de pastas.

### Lacuna 2 — Máquina de estado de dados (live/cache/saved/demo)
O TASK.md define uma regra fundamental: cada tela deve indicar a origem dos dados (Ao vivo → Cache → Salvo → Demo). Isso é um padrão transversal que precisa ser modelado como camada de abstração antes de implementar qualquer integração de plataforma.

### Lacuna 3 — Gestão de tokens OAuth multi-plataforma
O produto integra 6+ plataformas com OAuth diferente (Google, Meta, WhatsApp). Armazenamento seguro de tokens, refresh automático, detecção de expiração e revogação são requisitos transversais não triviais.

### Lacuna 4 — Isolamento de dados por usuário (multi-tenancy)
O TASK.md é explícito: isolamento deve ser garantido em nível de banco, não apenas aplicação. A modelagem do schema (user_id como FK em todas as tabelas de métricas e tokens) precisa ser feita no início.

### Lacuna 5 — Conformidade LGPD
Requer: consentimento explícito no primeiro login, Termos de Uso/Política de Privacidade, exportação de dados, exclusão de conta com limpeza completa. Não é feature opcional — é requisito legal.

### Lacuna 6 — Modo Demonstração obrigatório
A aplicação deve funcionar 100% sem nenhuma conta conectada, com dados fictícios claramente sinalizados. É o fluxo de onboarding/trial que converte novos usuários.

### Lacuna 7 — APIs com limites severos (rate limiting)
YouTube Analytics API e Meta Marketing API têm quotas diárias rígidas. A estratégia de cache e snapshot é crítica para não inviabilizar o produto em uso real.

### Lacuna 8 — Gerador de Ideias e Pesquisa Viral dependem de IA generativa
Esses módulos usam IA (provavelmente Claude ou GPT) para gerar conteúdo. Precisam de integração com API de LLM — não basta só dados das plataformas.

### Lacuna 9 — Sistema de Habilidades é um scheduler de tarefas
O módulo de automações recorrentes requer um job scheduler no backend (cron, BullMQ ou similar) para executar tarefas periódicas por usuário. É uma peça de infraestrutura não-trivial.

### Lacuna 10 — PDF Export (Relatórios) requer biblioteca server-side
Geração de PDF com identidade visual do GRZ exige Puppeteer ou similar rodando no servidor — não é trivial em ambiente cloud.

### Lacuna 11 — Radar de Presença usa Google Places API (dados públicos)
Diferente dos outros módulos que exigem conta conectada, o Radar pode buscar qualquer negócio pelo nome. É uma feature de alto valor para aquisição (usuário vê valor antes de conectar qualquer conta).

### Lacuna 12 — WhatsApp Bot requer integração com Evolution API ou Z-API
Não é uma API oficial Meta — é um wrapper não-oficial. Requer instância própria ou serviço terceiro. Escopo e confiabilidade devem ser considerados no planejamento.

### Lacuna 13 — Design system / identidade visual
O design do protótipo deve ser fielmente reproduzido: fundo #080d19, gradiente roxo-ciano na sidebar, cards com bordas sutis, gráficos com paleta específica. Requer configuração de Tailwind com tokens de design customizados.

---

## Priorização

As features são ordenadas por **impacto × viabilidade × dependências lógicas**. Features de infraestrutura bloqueiam tudo — entram primeiro.

| # | Discovery | Score | Justificativa |
|---|-----------|-------|---------------|
| 1 | Scaffold + stack setup (monorepo, DB, auth esqueleto) | 10 | Bloqueia tudo. Sem isso nada funciona. |
| 2 | Autenticação Google OAuth 2.0 + criação de perfil | 10 | Gate de entrada. Toda rota depende disso. |
| 3 | Máquina de estado de dados (live/cache/saved/demo) | 9 | Padrão transversal. Define como cada módulo exibe dados. |
| 4 | Modo Demonstração (dados fictícios sinalizados) | 9 | Permite onboarding e teste sem integrações. Alto impacto em conversão. |
| 5 | Conexões Externas (OAuth connection manager) | 9 | Sem isso nenhuma integração real funciona. |
| 6 | Schema do banco + isolamento multi-tenant + token storage seguro | 9 | Requisito de segurança e LGPD. Não pode ser retrofitted depois. |
| 7 | LGPD compliance (consentimento, ToS, export, delete) | 8 | Requisito legal obrigatório. |
| 8 | Design system + layout shell (sidebar, dark theme, tokens CSS) | 8 | Todos os módulos de UI dependem disto. |
| 9 | Dashboard Geral (visão consolidada) | 8 | Tela inicial pós-login. Primeiro impacto do produto no usuário. |
| 10 | Radar de Presença (Google Places API, dados públicos) | 8 | Valor antes de conectar conta. Feature de aquisição. |
| 11 | Google Meu Negócio (Google Business Profile API) | 7 | Módulo central, inspiração no GBP Check concorrente. |
| 12 | Instagram (Instagram Graph API) | 7 | Plataforma de maior volume no nicho do usuário típico. |
| 13 | YouTube (YouTube Data + Analytics API) | 7 | Segunda maior plataforma. Rate limits manejáveis. |
| 14 | Tráfego Pago (Google Ads + Meta Ads APIs) | 7 | Alto valor para agências. Duas APIs diferentes. |
| 15 | Gestão de tokens: refresh, expiração, revogação multi-plataforma | 7 | Transversal. Sem isso as integrações quebram em produção. |
| 16 | Gerador de Ideias (IA generativa + análise de métricas) | 6 | Diferencial do produto. Depende das integrações de plataforma. |
| 17 | Calendário de Conteúdo (CRUD de agendamentos, persistência) | 6 | Complemento natural do Gerador de Ideias. |
| 18 | Atendimento IA (funil de atendimento, conversas) | 6 | Requer integração com sistema de IA de atendimento externo. |
| 19 | WhatsApp Bot (Evolution API / Z-API) | 5 | API não-oficial, instância própria necessária. Complexidade alta, escopo arriscado. |
| 20 | Pesquisa Viral (monitoramento de tendências multi-plataforma) | 5 | Depende de APIs de terceiros para tendências (TikTok, Twitter/X) — acesso restrito. |
| 21 | Sistema de Habilidades (job scheduler por usuário) | 5 | Infraestrutura complexa (BullMQ/cron). Útil mas não crítico para MVP. |
| 22 | Relatórios PDF (exportação com identidade visual) | 4 | Útil mas não bloqueia uso do produto. Puppeteer em cloud tem complexidade. |
| 23 | Responsividade mobile (layout adaptativo em todos os módulos) | 7 | Requisito não-funcional que deve ser aplicado junto com cada módulo de UI. |
| 24 | SSE / realtime updates (dados ao vivo no frontend) | 6 | Experiência premium. Depende da stack de backend (Hono + SSE já planejado). |
