# GRZ - User Stories

Historias de usuario da wave 1, agrupadas por tipo de usuario, com criterios de aceite verificaveis.

---

## Visitante (nao autenticado)

### US001 - Login com Google
**Como** visitante
**Quero** entrar com minha conta Google
**Para** acessar a plataforma sem precisar criar senha

**Criterios de Aceite:**
- [ ] Tela de login exibe botao "Entrar com Google" em destaque
- [ ] Link para Termos de Uso e Politica de Privacidade visiveis na tela
- [ ] Ao clicar, fluxo OAuth do Google e iniciado com parametro `state`
- [ ] No retorno, perfil e criado automaticamente se nao existir
- [ ] Sessao persiste via HTTP-only cookie

**Requisitos:** OSD001, OSD002, OSD006, RNF001, RNF003

### US002 - Consentimento no primeiro acesso
**Como** visitante em primeiro acesso
**Quero** revisar e aceitar os termos antes de usar o produto
**Para** saber quais dados serao coletados

**Criterios de Aceite:**
- [ ] Apos login inicial, modal de consentimento exibe ToS + Privacidade
- [ ] Checkbox "Li e aceito" deve estar marcado para prosseguir
- [ ] Consentimento e registrado com timestamp e versao
- [ ] Recusa fecha a sessao e retorna a tela de login

**Requisitos:** OSD007, OSD010, OSD013

### US003 - Exploracao em modo demonstracao
**Como** visitante
**Quero** navegar pelos modulos sem conectar nenhuma conta
**Para** avaliar o produto antes de autorizar integracoes

**Criterios de Aceite:**
- [ ] Todos os 14 modulos carregam com dados ficticios quando nenhuma plataforma esta conectada
- [ ] Banner "Modo Demonstracao" visivel no topo de cada modulo
- [ ] CTA "Conectar <plataforma>" direciona para Conexoes Externas

**Requisitos:** OSD043, OSD053, RNF061

### US004 - Radar de Presenca sem conta
**Como** visitante
**Quero** pesquisar qualquer negocio no Radar de Presenca
**Para** ver o valor do produto antes de logar

**Criterios de Aceite:**
- [ ] Busca por nome retorna resultados via Google Places API
- [ ] Exibe nota, quantidade de avaliacoes e completude do perfil
- [ ] Funciona para usuarios nao autenticados

**Requisitos:** OSD061

---

## Usuario Autenticado

### US010 - Dashboard Geral na entrada
**Como** usuario autenticado
**Quero** ver um painel consolidado logo apos o login
**Para** ter uma visao rapida de todas as minhas presencas digitais

**Criterios de Aceite:**
- [ ] Rota `/` redireciona para Dashboard
- [ ] Cards mostram resumo por plataforma conectada
- [ ] Cada card exibe badge de origem dos dados (Ao vivo / Salvo / Demo)
- [ ] Loading skeletons enquanto dados sao buscados

**Requisitos:** OSD060, OSD040, OSD052

### US011 - Conectar plataformas
**Como** usuario autenticado
**Quero** conectar Instagram, YouTube, Google Business e outras contas
**Para** visualizar metricas reais

**Criterios de Aceite:**
- [ ] Modulo Conexoes Externas lista todas as plataformas suportadas
- [ ] Cada item mostra status: conectado, desconectado, expirado
- [ ] Botao "Conectar" inicia fluxo OAuth da plataforma
- [ ] Apos conexao bem-sucedida, data do ultimo sync e exibida
- [ ] Botao "Desconectar" revoga tokens e atualiza status

**Requisitos:** OSD030, OSD031, OSD032, OSD035, OSD066

### US012 - Refresh automatico de token
**Como** usuario autenticado com token expirado
**Quero** que o sistema renove o token em background
**Para** nao perder acesso as minhas metricas

**Criterios de Aceite:**
- [ ] Ao detectar token expirado, backend usa refresh_token
- [ ] Em caso de falha apos 3 tentativas, plataforma fica marcada `expired`
- [ ] Usuario recebe aviso na tela de Conexoes
- [ ] Tentativas nao sao visiveis no frontend

**Requisitos:** OSD033, OSD034, RNF030, RNF031

### US013 - Dados salvos quando API falha
**Como** usuario autenticado
**Quero** ver meus ultimos dados quando a API estiver indisponivel
**Para** nao ficar sem informacao

**Criterios de Aceite:**
- [ ] Tela mostra snapshot mais recente salvo no banco
- [ ] Badge amarelo "Salvo em <data>" visivel
- [ ] Tentativa de refresh e feita em background

**Requisitos:** OSD042, RNF042

### US014 - Modulo Google Meu Negocio
**Como** usuario autenticado com GBP conectado
**Quero** ver metricas do meu perfil
**Para** saber como meus clientes me encontram

**Criterios de Aceite:**
- [ ] Exibe nota media, avaliacoes recentes e visualizacoes
- [ ] Lista posts recentes com status
- [ ] Permite responder avaliacoes diretamente
- [ ] Badge de origem dos dados visivel

**Requisitos:** OSD062

### US015 - Modulo Instagram
**Como** usuario autenticado com Instagram conectado
**Quero** ver o desempenho do meu perfil
**Para** decidir o que publicar

**Criterios de Aceite:**
- [ ] Grafico de evolucao de seguidores
- [ ] Breakdown por formato: Reels, Carrossel, Imagem
- [ ] Horarios de melhor engajamento
- [ ] Badge de origem dos dados visivel

**Requisitos:** OSD063

### US016 - Modulo YouTube
**Como** usuario autenticado com YouTube conectado
**Quero** ver metricas do meu canal
**Para** otimizar meus videos

**Criterios de Aceite:**
- [ ] Cards de inscritos, visualizacoes, watch time, CTR
- [ ] Top 10 videos por visualizacao
- [ ] Separacao entre Videos Longos e Shorts
- [ ] Badge de origem dos dados visivel

**Requisitos:** OSD064

### US017 - Modulo Trafego Pago
**Como** usuario autenticado com Google Ads e/ou Meta Ads conectado
**Quero** ver dados de campanhas lado a lado
**Para** comparar ROAS entre plataformas

**Criterios de Aceite:**
- [ ] Cards de investimento, conversoes, ROAS por plataforma
- [ ] Grafico comparativo Google vs Meta
- [ ] Tabela de campanhas com ordenacao
- [ ] Badge de origem dos dados visivel

**Requisitos:** OSD065

### US018 - Calendario de Conteudo
**Como** usuario autenticado
**Quero** agendar publicacoes em grade semanal
**Para** organizar minha producao de conteudo

**Criterios de Aceite:**
- [ ] Grade com dias da semana x plataformas
- [ ] Criar, editar e remover itens
- [ ] Itens persistem entre sessoes
- [ ] Funciona em desktop e mobile

**Requisitos:** OSD067, OSD051

### US019 - Gerador de Ideias
**Como** usuario autenticado
**Quero** receber sugestoes de conteudo com base em minhas metricas
**Para** poupar tempo de pesquisa

**Criterios de Aceite:**
- [ ] Lista de ideias rankeadas por potencial
- [ ] Cada ideia tem formato, tema, hook e urgencia
- [ ] Botao "Enviar para Calendario" copia ideia para agendamento

**Requisitos:** OSD068, OSD067

### US020 - Exportar meus dados
**Como** usuario autenticado
**Quero** baixar um JSON com todos os meus dados
**Para** exercer meu direito de portabilidade LGPD

**Criterios de Aceite:**
- [ ] Configuracoes > Privacidade > "Exportar dados" gera arquivo JSON
- [ ] Arquivo inclui perfil, snapshots e preferencias (nunca tokens)
- [ ] Download inicia no browser apos gerar

**Requisitos:** OSD011, RNF011

### US021 - Excluir minha conta
**Como** usuario autenticado
**Quero** apagar minha conta e todos os dados
**Para** exercer meu direito ao esquecimento

**Criterios de Aceite:**
- [ ] Acao fica em Configuracoes > Privacidade > "Excluir conta"
- [ ] Confirmacao via modal proprio (nao nativo do browser)
- [ ] Apos confirmar, backend agenda exclusao e desloga
- [ ] Dados sao apagados em ate 30 dias com log de auditoria

**Requisitos:** OSD012, RNF012

---

## Rastreabilidade

| Historia | Requisitos |
|----------|-----------|
| US001 | OSD001, OSD002, OSD006, RNF001, RNF003 |
| US002 | OSD007, OSD010, OSD013 |
| US003 | OSD043, OSD053, RNF061 |
| US004 | OSD061 |
| US010 | OSD060, OSD040, OSD052 |
| US011 | OSD030-OSD032, OSD035, OSD066 |
| US012 | OSD033, OSD034, RNF030, RNF031 |
| US013 | OSD042, RNF042 |
| US014 | OSD062 |
| US015 | OSD063 |
| US016 | OSD064 |
| US017 | OSD065 |
| US018 | OSD067, OSD051 |
| US019 | OSD068, OSD067 |
| US020 | OSD011, RNF011 |
| US021 | OSD012, RNF012 |
