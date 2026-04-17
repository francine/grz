Vibrar a aplicação prototipada em:

https://fabio-ia-app.netlify.app

GRZ — Gestão Risco Zero
Prompt de Produto para Vibe Coding

O que é o GRZ
GRZ é uma plataforma SaaS chamada Gestão Risco Zero, cujo propósito é centralizar e potencializar a presença digital de profissionais, empreendedores e criadores de conteúdo. O usuário conecta suas contas das principais plataformas digitais e passa a ter uma visão unificada de tudo que importa para crescer online — métricas, leads, conteúdo, campanhas, atendimento e reputação — em um único lugar.
O protótipo visual de referência está em https://fabio-ia-app.netlify.app. Ele define fielmente o design, a navegação, os módulos e a experiência visual que devem ser reproduzidos. Os dados exibidos no protótipo são fictícios e servem apenas para ilustrar o layout. A aplicação real deve buscar dados verdadeiros das APIs de cada plataforma conectada pelo usuário.
O principal concorrente de referência é o https://app.gbpcheck.com, focado em Google Meu Negócio. O GRZ vai além, cobrindo múltiplos canais digitais.

Usuário e Contexto
O usuário típico é um profissional liberal, agência de marketing, consultor ou criador de conteúdo que mantém presença ativa em múltiplas plataformas digitais. Ele não é desenvolvedor e não quer lidar com complexidade técnica. Ele quer respostas rápidas: "Como meus clientes me encontram?", "qual minha reputacao?", "como consigo visibilidade na internet pra atrair mais clients?", "Meu negócio está crescendo?", "Qual conteúdo está performando melhor?", "Onde estou perdendo clientes?", "O que devo publicar essa semana?".

Módulos do Produto
O protótipo define os seguintes módulos. Cada um deve ser implementado com dados reais vindos das APIs correspondentes. A IA responsável pelo código deve pesquisar e compreender cada API, seus endpoints, escopos de autenticação, limites e como mapear os dados retornados para as métricas exibidas.
1. Dashboard Geral
Visão consolidada de todas as plataformas conectadas. Exibe os principais indicadores de cada canal em tempo real, gráficos de evolução, dados de audiência agregados e sugestões de conteúdo de alta prioridade. É a tela inicial após o login.
2. Radar de Presença
Módulo de SEO local e reputação digital. Permite buscar qualquer negócio pelo nome e analisar sua presença no Google — nota, completude do perfil, avaliações, posicionamento geográfico em mapas, geração de leads locais e análise de concorrentes. Inspirado diretamente no GBP Check. Usa dados públicos e APIs do Google Maps/Places.
3. Google Meu Negócio
Painel dedicado à gestão da conta Google Business Profile do usuário. Exibe métricas de visibilidade, interações, avaliações recentes, posts publicados e recomendações para melhorar o perfil. Permite responder avaliações diretamente pela plataforma.
4. Instagram
Análise profunda do perfil Instagram conectado. Métricas de seguidores, alcance, engajamento, salvamentos e desempenho por formato de conteúdo (Reels, Carrosséis, Imagens). Identifica os melhores horários para publicar, os temas que mais performam e a evolução semanal do canal.
5. YouTube
Análise do canal YouTube conectado. Métricas de inscritos, visualizações, watch time, CTR, retenção por formato (Vídeos Longos vs Shorts) e crescimento histórico. Lista os vídeos de melhor e pior desempenho com insights de otimização.
6. Tráfego Pago
Painel unificado de campanhas pagas em Google Ads e Meta Ads (Instagram/Facebook). Exibe investimento, retorno (ROAS), conversões, custo por resultado e evolução das campanhas. O usuário pode ver lado a lado o desempenho de cada plataforma de anúncios.
7. Atendimento IA
Central de atendimento automatizado. Exibe métricas do funil de atendimento: chamadas recebidas, atendidas pela IA, leads qualificados, conversões e abandonos. Mostra as conversas recentes com status e tempo de resposta.
8. WhatsApp Bot
Painel do bot de WhatsApp. Exibe volume de conversas, leads capturados, agendamentos realizados e avaliações do atendimento. Monitora o status do bot em tempo real e lista as conversas mais recentes.
9. Gerador de Ideias
Motor de geração de conteúdo com IA. Analisa as métricas do usuário nas plataformas conectadas e sugere ideias de conteúdo ranqueadas por potencial viral. Cada ideia vem com formato sugerido, tema, hook e urgência de publicação. Usa IA generativa quando disponível.
10. Pesquisa Viral
Monitora conteúdos virais no nicho do usuário nas principais redes sociais. Apresenta o que está performando nessa semana em TikTok, Instagram, YouTube e Twitter, e transforma essas referências em sugestões estratégicas de Shorts e Reels adaptadas ao canal do usuário.
11. Calendário de Conteúdo
Planejamento visual de publicações. O usuário organiza e agenda seus conteúdos em uma grade semanal por plataforma. Os itens vêm das ideias geradas ou são criados manualmente. O calendário persiste entre sessões e é acessível de qualquer dispositivo.
12. Sistema de Habilidades
Gerenciador de automações recorrentes. O usuário configura "habilidades" — tarefas automáticas que o sistema executa periodicamente, como monitorar o Instagram a cada 15 dias, gerar ideias semanalmente ou atualizar o dashboard diariamente. Cada habilidade tem frequência, histórico de execuções e pode ser pausada ou removida.
13. Relatórios
Geração de relatórios consolidados em PDF. O usuário pode exportar resumos executivos mensais por plataforma ou um relatório completo com todas as métricas do período. Os relatórios têm a identidade visual do GRZ.
14. Conexões Externas
Central de integração de contas. O usuário conecta cada plataforma fornecendo suas credenciais ou autorizando via OAuth. A tela mostra quais plataformas estão ativas, a data do último sync e permite reconectar ou desconectar a qualquer momento.

Autenticação e Segurança
O acesso à plataforma é feito exclusivamente via login social com Google (OAuth 2.0). Não há cadastro manual com email e senha. Ao fazer login pela primeira vez, um perfil é criado automaticamente para o usuário.
Todas as rotas da aplicação são protegidas — usuários não autenticados são redirecionados para a tela de login. A sessão é mantida de forma segura e renovada automaticamente.
Cada usuário enxerga e acessa somente seus próprios dados. O isolamento de dados entre usuários é garantido em nível de banco de dados, não apenas em nível de aplicação. Tokens e credenciais de APIs externas são armazenados de forma segura, associados ao usuário autenticado, e nunca expostos no frontend.

Persistência de Dados
A aplicação usa um banco de dados gerenciado na nuvem. Dados sensíveis devem ser criptografados. precisamos respeitar a lei LGPD

Quando uma plataforma está conectada e o token é válido, os dados são buscados da API em tempo real e o snapshot é atualizado. Quando o token está expirado ou a API está indisponível, o sistema usa o último snapshot salvo. Quando não há nenhum dado real disponível (usuário novo ou plataforma não conectada), a tela exibe dados de demonstração com indicação clara de que são dados fictícios e um convite para conectar a conta real.

Lógica de Dados — O que exibir e de onde
Esta é a regra fundamental do sistema: cada tela deve sempre indicar ao usuário a origem e a atualidade dos dados que está vendo.
A aplicação opera em quatro estados por plataforma, em ordem de prioridade:

Dados ao vivo — plataforma conectada, token válido, API respondeu agora. Indicar com badge verde "Ao vivo".
Dados em cache — mesmos dados da última chamada, ainda dentro do prazo de validade (minutos). Transparente para o usuário.
Dados salvos — último snapshot persistido no banco, pode ter horas ou dias. Indicar com badge amarelo e a data do último sync.
Dados de demonstração — nenhum dado real disponível. Exibir banner informativo convidando o usuário a conectar sua conta. Todos os números são fictícios e claramente sinalizados.

A IA responsável pela implementação deve pesquisar e compreender as APIs reais de cada plataforma — Instagram Graph API, YouTube Data API, YouTube Analytics API, Google Business Profile API, Google Places API, Google Ads API, Meta Marketing API, e as APIs de WhatsApp (Evolution API ou Z-API) — entendendo os escopos de autorização necessários, os endpoints corretos, os limites de requisição e como mapear as respostas para as métricas que o produto exibe.

Métricas que o Produto Deve Ser Capaz de Exibir
A IA deve descobrir como obter cada uma dessas métricas das APIs reais correspondentes:
Presença Local (Google): nota média, número de avaliações, completude do perfil, visualizações do perfil, aparições em buscas, cliques no site, cliques para ligar, pedidos de rota, mensagens recebidas, posts publicados, posicionamento geográfico no Maps.
Instagram: seguidores totais e crescimento, alcance, impressões, taxa de engajamento, salvamentos, desempenho por formato (Reels, Carrosséis, Imagens), melhores horários de publicação, performance por tema/hashtag, dados demográficos da audiência.
YouTube: inscritos totais e crescimento, visualizações totais e por período, watch time médio, CTR (taxa de clique na miniatura), retenção média, desempenho por formato (Vídeos Longos vs Shorts), top vídeos por visualização, dados de audiência.
Google Ads: investimento total, impressões, cliques, CTR, CPC médio, conversões, taxa de conversão, CPA, ROAS, desempenho por campanha.
Meta Ads: investimento total, alcance, impressões, cliques, CTR, CPM, conversões, CPA, ROAS, desempenho por campanha.
WhatsApp Bot: total de conversas, leads capturados, agendamentos, taxa de conversão, tempo médio de resposta, taxa de abandono, volume por período.

LGPD e Privacidade
A plataforma lida com dados pessoais dos usuários e dados de terceiros (clientes dos negócios analisados). As seguintes obrigações devem ser atendidas:

Termos de Uso e Política de Privacidade devem ser apresentados na tela de login e estar acessíveis em link permanente no rodapé.
O usuário deve consentir explicitamente antes de fazer login pela primeira vez.
Deve ser informado claramente quais dados são coletados, com qual finalidade e por quanto tempo são retidos.
O usuário tem o direito de exportar seus dados e de deletar sua conta com todos os dados associados a qualquer momento — essa funcionalidade deve existir na área de configurações.
Tokens e credenciais de APIs externas são tratados como dados sensíveis e nunca são exibidos em texto claro na interface após serem salvos.
Cookies e armazenamento local devem respeitar o consentimento do usuário.
A plataforma não compartilha dados do usuário com terceiros além das próprias APIs que o usuário autorizou.
Dados sensíveis nunca podem ser vazados.


Experiência do Usuário

O design visual deve ser idêntico ao protótipo — fundo escuro (#080d19), sidebar fixa com gradiente roxo-ciano, cards com bordas sutis, tipografia Inter, gráficos com cores da paleta do produto.
A aplicação deve ser totalmente responsiva — funcionar bem em desktop e em dispositivos móveis.
Toda ação do usuário que gera espera deve ter feedback visual (loading, skeletons, toasts de sucesso e erro).
Quando uma plataforma não está conectada, a tela correspondente não deve quebrar — deve exibir o estado vazio com convite claro para conectar.
A navegação entre os módulos deve ser instantânea, sem recarregamento de página.
A aplicação deve funcionar completamente em modo demonstração sem nenhuma conta conectada, para que o usuário possa explorar o produto antes de se comprometer com as integrações.

Precisa descobrir:

Quais APIs usar para cada plataforma e quais endpoints retornam cada métrica
Quais escopos OAuth solicitar para cada nível de acesso (leitura de métricas é diferente de publicação)
Como lidar com tokens expirados, refresh tokens e revogação de acesso
Como calcular métricas derivadas que as APIs não retornam diretamente (ex: taxa de engajamento calculada a partir de likes + comentários + alcance)
Qual a melhor estratégia de cache e atualização de dados para cada plataforma (algumas permitem polling frequente, outras têm limites severos)
Como estruturar o banco de dados para suportar histórico de métricas e comparativos temporais
Quais bibliotecas, serviços e padrões são mais adequados para cada parte do sistema


Entrega Esperada
Uma aplicação web completa, funcional, segura e pronta para produção que:

Reproduz fielmente o design e a navegação do protótipo
Integra com as APIs reais das plataformas suportadas
Persiste dados por usuário com isolamento completo
Funciona em modo demonstração quando nenhuma API está conectada
Atende às obrigações de LGPD
Está pronta para deploy e pode ser acessada por múltiplos usuários simultaneamente