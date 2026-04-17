# GRZ - Requisitos Funcionais e Nao Funcionais

Este documento lista os requisitos atomicos e testaveis que guiam a implementacao do GRZ na wave 1.

---

## Autenticacao e Sessao

### RF - Requisitos Funcionais

| ID | Requisito |
|----|-----------|
| OSD001 | O sistema deve permitir login exclusivamente via Google OAuth 2.0 |
| OSD002 | O sistema deve criar automaticamente um perfil no primeiro login, sem formulario adicional |
| OSD003 | O sistema deve redirecionar usuarios nao autenticados para a tela de login ao tentar acessar qualquer rota protegida |
| OSD004 | O sistema deve renovar a sessao do usuario automaticamente enquanto houver atividade, sem exigir novo login |
| OSD005 | O sistema deve permitir logout explicito, invalidando a sessao atual |
| OSD006 | O sistema deve exibir Termos de Uso e Politica de Privacidade na tela de login com link permanente no rodape |
| OSD007 | O sistema deve exigir consentimento explicito (checkbox) antes de concluir o primeiro login |

### RNF - Requisitos Nao Funcionais

| ID | Requisito |
|-----|-----------|
| RNF001 | A sessao deve ser mantida via HTTP-only cookie com SameSite=Lax e Secure em producao |
| RNF002 | O token de sessao deve expirar em 30 dias apos a ultima atividade |
| RNF003 | O fluxo OAuth deve usar o parametro `state` aleatorio para prevenir CSRF |
| RNF004 | O client_secret do Google OAuth nunca deve ser exposto ao frontend |

---

## LGPD e Privacidade

### RF - Requisitos Funcionais

| ID | Requisito |
|----|-----------|
| OSD010 | O sistema deve armazenar o registro do consentimento do usuario com timestamp e versao do ToS aceita |
| OSD011 | O sistema deve permitir ao usuario exportar todos os seus dados em formato JSON na area de configuracoes |
| OSD012 | O sistema deve permitir ao usuario excluir sua conta, apagando dados pessoais, metricas e tokens do banco |
| OSD013 | O sistema deve informar em texto claro quais dados sao coletados, com qual finalidade e tempo de retencao |
| OSD014 | O sistema deve respeitar consentimento de cookies nao essenciais |
| OSD015 | O sistema nao deve compartilhar dados do usuario com terceiros alem das APIs autorizadas explicitamente |

### RNF - Requisitos Nao Funcionais

| ID | Requisito |
|-----|-----------|
| RNF010 | Tokens OAuth de plataformas externas devem ser criptografados em repouso com AES-256-GCM antes de persistir |
| RNF011 | Dados sensiveis (tokens, credenciais) nunca devem ser retornados em texto claro pela API nem renderizados no frontend |
| RNF012 | A exclusao de conta deve ser efetivada em ate 30 dias, com log de auditoria da solicitacao |

---

## Isolamento Multi-Tenant

### RF - Requisitos Funcionais

| ID | Requisito |
|----|-----------|
| OSD020 | O sistema deve garantir que cada usuario so acesse seus proprios dados |
| OSD021 | Toda query ao banco que leia dados de plataformas deve filtrar por `user_id` do usuario autenticado |
| OSD022 | O backend deve rejeitar com 403 qualquer requisicao que tente acessar recursos de outro `user_id` |

### RNF - Requisitos Nao Funcionais

| ID | Requisito |
|-----|-----------|
| RNF020 | Toda tabela de dominio deve possuir coluna `user_id` como FK nao-nulavel para `users.id` |
| RNF021 | Indices compostos que incluam `user_id` devem ser criados para queries frequentes |

---

## Conexoes Externas e Tokens

### RF - Requisitos Funcionais

| ID | Requisito |
|----|-----------|
| OSD030 | O sistema deve permitir conectar e desconectar cada plataforma: Google Business, Instagram, YouTube, Google Ads, Meta Ads, WhatsApp |
| OSD031 | O sistema deve exibir o status de cada conexao: conectado, desconectado, expirado, erro |
| OSD032 | O sistema deve exibir a data do ultimo sync bem-sucedido por plataforma |
| OSD033 | O sistema deve tentar refresh automatico de tokens expirados usando refresh_token quando disponivel |
| OSD034 | O sistema deve marcar uma conexao como `expired` quando o refresh falha e notificar o usuario |
| OSD035 | O sistema deve permitir revogacao explicita de conexao, chamando o endpoint de revogacao da plataforma quando existir |

### RNF - Requisitos Nao Funcionais

| ID | Requisito |
|-----|-----------|
| RNF030 | O refresh de token deve ser tentado no maximo 3 vezes com backoff exponencial antes de marcar como `expired` |
| RNF031 | O refresh deve ocorrer no backend e nunca no frontend |

### Matriz de Permissoes de Escopo OAuth

| Plataforma | Escopos Minimos Leitura | Escopos Adicionais Escrita |
|------------|------------------------|----------------------------|
| Google (base) | openid, email, profile | - |
| Google Business Profile | business.manage (read) | business.manage (reply reviews, post) |
| YouTube | youtube.readonly, yt-analytics.readonly | - |
| Google Ads | adwords (read reports) | - |
| Instagram (via Meta) | instagram_basic, instagram_manage_insights, pages_read_engagement | - |
| Meta Ads | ads_read | - |
| WhatsApp (Evolution/Z-API) | token da instancia | - |

---

## Estado dos Dados (Live / Cache / Saved / Demo)

### RF - Requisitos Funcionais

| ID | Requisito |
|----|-----------|
| OSD040 | O sistema deve, para cada plataforma, exibir um badge indicando a origem dos dados: "Ao vivo", "Salvo (<data>)" ou "Demo" |
| OSD041 | O sistema deve, quando a plataforma estiver conectada e o token valido, buscar dados da API em tempo real e atualizar o snapshot |
| OSD042 | O sistema deve usar snapshot salvo quando o token estiver expirado ou a API indisponivel, indicando ao usuario a data do ultimo sync |
| OSD043 | O sistema deve usar dados de demonstracao quando nao houver conta conectada nem snapshot salvo, com banner informativo |
| OSD044 | O sistema deve usar cache in-memory transparente para a segunda chamada dentro da janela de TTL configurada por plataforma |

### RNF - Requisitos Nao Funcionais

| ID | Requisito |
|-----|-----------|
| RNF040 | TTL de cache in-memory padrao: 5 minutos, configuravel por plataforma |
| RNF041 | Snapshot no banco deve persistir como JSON versionado com timestamp |
| RNF042 | A primeira carga de dashboard deve exibir conteudo em ate 2s mesmo usando dados salvos |

---

## UI e Layout

### RF - Requisitos Funcionais

| ID | Requisito |
|----|-----------|
| OSD050 | O sistema deve ter sidebar fixa esquerda com os 14 modulos e destaque do item ativo |
| OSD051 | O sistema deve funcionar de forma responsiva em desktop e mobile sem quebra de layout |
| OSD052 | Toda acao que gera espera deve exibir loading, skeleton ou toast |
| OSD053 | Quando uma plataforma nao esta conectada, a tela do modulo correspondente deve exibir estado vazio com CTA de conectar, sem quebrar |
| OSD054 | A navegacao entre modulos deve ocorrer sem recarregamento de pagina |

### RNF - Requisitos Nao Funcionais

| ID | Requisito |
|-----|-----------|
| RNF050 | Background primario da UI deve ser `#080d19` |
| RNF051 | Fonte primaria deve ser Inter |
| RNF052 | Sidebar deve usar gradiente roxo-ciano definido em tokens CSS |
| RNF053 | UI deve atingir Lighthouse Accessibility >= 90 |
| RNF054 | Bundle inicial do frontend deve ficar <= 300KB gzip |

---

## Modulos de Metricas

### RF - Requisitos Funcionais

| ID | Requisito |
|----|-----------|
| OSD060 | O sistema deve exibir o Dashboard Geral como tela inicial apos o login, consolidando metricas das plataformas conectadas |
| OSD061 | O sistema deve exibir o modulo Radar de Presenca, permitindo busca de qualquer negocio por nome via Google Places API, sem exigir conta conectada |
| OSD062 | O sistema deve exibir o modulo Google Meu Negocio com metricas de visibilidade, interacoes, avaliacoes e posts |
| OSD063 | O sistema deve exibir o modulo Instagram com metricas de seguidores, alcance, engajamento e desempenho por formato |
| OSD064 | O sistema deve exibir o modulo YouTube com metricas de inscritos, visualizacoes, watch time, CTR e retencao |
| OSD065 | O sistema deve exibir o modulo Trafego Pago com dados agregados de Google Ads e Meta Ads |
| OSD066 | O sistema deve exibir o modulo Conexoes Externas listando todas as plataformas e estado de cada uma |
| OSD067 | O sistema deve exibir o modulo Calendario de Conteudo em grade semanal por plataforma com CRUD de agendamentos |
| OSD068 | O sistema deve exibir o modulo Gerador de Ideias com sugestoes rankeadas por potencial viral |

### RNF - Requisitos Nao Funcionais

| ID | Requisito |
|-----|-----------|
| RNF060 | Atualizacoes de dados ao vivo devem usar SSE; polling e proibido |
| RNF061 | Cada modulo deve ter modo demonstracao funcional sem dependencia de API externa |

---

## Rastreabilidade

| Area | IDs |
|------|-----|
| Autenticacao | OSD001-OSD007, RNF001-RNF004 |
| LGPD | OSD010-OSD015, RNF010-RNF012 |
| Multi-tenant | OSD020-OSD022, RNF020-RNF021 |
| Conexoes/Tokens | OSD030-OSD035, RNF030-RNF031 |
| Estado dos Dados | OSD040-OSD044, RNF040-RNF042 |
| UI/Layout | OSD050-OSD054, RNF050-RNF054 |
| Modulos | OSD060-OSD068, RNF060-RNF061 |
