# Backlog — Confrontos

Backlog derivado da descrição do produto (fantasy game multiesportivo com gestão
multiequipes e matchmaking regional). Cada bloco abaixo é uma issue pronta para o
GitHub: título, labels, milestone, escopo e critérios de aceite.

> **Status:** os 24 itens já estão implementados no repositório.
> Veja [`IMPLEMENTACAO.md`](IMPLEMENTACAO.md) para o mapa item → código → teste.
> Este documento segue valendo como registro do escopo e dos critérios de aceite.

- **Criar automaticamente:** `./scripts/create-github-issues.sh` (roda em modo
  _dry-run_ por padrão; `--create` publica de verdade).
- **Criar manualmente:** copie o corpo de cada bloco para uma nova issue.

## Premissas

1. **Não há backend.** O repositório é um scaffold Nuxt 4 (`app/`) com Jest e
   Cypress. `CONF-03` cria a camada de domínio + fixtures em memória para que a
   UI evolua sem depender de API; a troca por um backend real é trabalho futuro
   e não está neste backlog.
2. **MaterializeCSS** é o design system definido pelo produto. A recomendação é
   `@materializecss/materialize` v2 (fork mantido pela comunidade, sem jQuery),
   já que o `materialize-css` v1 está descontinuado e exige jQuery.
3. **Componentes JS do Materialize precisam de inicialização client-side**
   (`onMounted` / `<ClientOnly>`), porque o Nuxt renderiza no servidor por padrão.
4. **Toda issue de UI entrega teste.** Componente/página nova → teste Jest;
   fluxo de usuário → spec Cypress.
5. Os três esportes (Futebol, Vôlei, Basquete) são **dados**, não código
   duplicado: modalidade é sempre parâmetro de filtro, ranking e classificação.

## Milestones

| Slug | Título | Objetivo |
|---|---|---|
| M1 | Fundação de UI | Materialize, layout, navbar e camada de domínio |
| M2 | Autenticação e Acesso | Login, sessão e rotas protegidas |
| M3 | Gestão Multiequipes | Painel do cartola, cadastro e troca de equipe |
| M4 | Radar e Matchmaking Regional | Busca de oponentes e desafios |
| M5 | Perfil do Clube | Vitrine pública, elenco, estatísticas e reputação |
| M6 | Central de Competições | Rodadas, resultados e classificação |
| M7 | Qualidade e CI | Pipeline, E2E dos fluxos críticos, a11y |

## Labels

| Label | Uso |
|---|---|
| `P0` | Bloqueia o resto do backlog |
| `P1` | Necessário para o produto fazer sentido |
| `P2` | Incremento de valor, pode esperar |
| `infra` | Build, dependências, tipos, CI |
| `ui` | Layout, componentes, estilo |
| `auth` | Login e sessão |
| `teams` | Multiequipes e cadastro |
| `matchmaking` | Radar, filtros, desafios |
| `club-profile` | Página do clube |
| `competitions` | Rodadas e classificação |
| `test` | Testes automatizados |

## Ordem sugerida

`CONF-01` → `CONF-02` → `CONF-03` desbloqueiam todo o resto. Depois M2 e M3 em
sequência (a navbar e o dashboard dependem de sessão e de equipe ativa). M4, M5 e
M6 podem seguir em paralelo. M7 pode começar junto com M2.

---

## M1 — Fundação de UI

<!--issue-->
### CONF-01 · Integrar MaterializeCSS ao projeto Nuxt
<!--meta labels=infra,ui,P0 milestone=M1-->

**Contexto.** O produto define MaterializeCSS (Material Design) como design
system, mas o projeto hoje só tem CSS inline na página de boas-vindas.

**Escopo**
- [ ] Adicionar `@materializecss/materialize` (v2, sem jQuery) como dependência.
- [ ] Registrar o CSS em `nuxt.config.ts` (`css: [...]`) e a fonte Roboto +
      Material Icons localmente (sem CDN externo).
- [ ] Criar `app/plugins/materialize.client.ts` expondo a inicialização dos
      componentes JS (modal, dropdown, sidenav, select, datepicker).
- [ ] Criar `app/assets/css/tokens.css` com as variáveis de cor do produto,
      incluindo uma cor de acento por modalidade (futebol, vôlei, basquete).
- [ ] Documentar no README como usar componentes que exigem init client-side.

**Critérios de aceite**
- [ ] `pnpm build` e `pnpm dev` sem erros nem warnings novos.
- [ ] Um card e um botão flutuante (FAB) Materialize renderizam com estilo
      correto na home, sem flash de conteúdo sem estilo.
- [ ] Nenhuma requisição a domínio externo em runtime (fonte e ícones servidos
      pelo próprio app).
- [ ] Zero erro de hidratação no console em SSR.

**Depende de:** —
<!--/issue-->

<!--issue-->
### CONF-02 · Layout global com Top Navbar fixa e navegação principal
<!--meta labels=ui,P0 milestone=M1-->

**Contexto.** A navegação é um cabeçalho horizontal fixo no topo, com acesso aos
módulos principais sem obstruir a área de trabalho.

**Escopo**
- [ ] Criar `app/layouts/default.vue` com navbar fixa (`nav` + `.nav-wrapper`)
      e área de conteúdo com o offset correto.
- [ ] Itens: **Painel Geral**, **Meus Times**, **Buscar Oponentes**,
      **Rodada Atual** — marcando o item ativo pela rota.
- [ ] Sidenav (menu hambúrguer) para telas estreitas, com os mesmos itens.
- [ ] Criar `app/layouts/auth.vue` (sem navbar) para telas de login.
- [ ] Criar as páginas-esqueleto das rotas: `/painel`, `/times`, `/radar`,
      `/rodada` (conteúdo placeholder, apenas título).

**Critérios de aceite**
- [ ] A navbar permanece visível ao rolar a página.
- [ ] O item correspondente à rota atual fica destacado.
- [ ] Em viewport ≤ 600px a navbar colapsa no sidenav e ele abre/fecha.
- [ ] Teste Jest do componente de navbar cobrindo o estado ativo por rota.
- [ ] Spec Cypress navegando pelos quatro itens e conferindo a URL.

**Depende de:** CONF-01
<!--/issue-->

<!--issue-->
### CONF-03 · Modelo de domínio e camada de dados com fixtures
<!--meta labels=infra,P0 milestone=M1-->

**Contexto.** Sem backend, toda a UI precisa de uma fonte de dados estável e
tipada para evoluir. Esta issue define o contrato que o backend futuro terá de
cumprir.

**Escopo**
- [ ] Tipos em `app/types/`: `Cartola`, `Equipe`, `Modalidade`
      (`futebol|volei|basquete`), `Sexo`, `Categoria`, `Atleta`, `Local`,
      `Confronto`, `Desafio`, `Avaliacao`, `Rodada`, `Classificacao`, `Regiao`
      (bairro, cidade, UF, coordenadas).
- [ ] Fixtures em `app/data/` com volume realista: ≥ 12 equipes cobrindo as três
      modalidades, ≥ 3 cidades, elencos, confrontos passados e futuros.
- [ ] Composables de acesso (`useEquipes`, `useCartola`, `useConfrontos`, …) com
      assinatura assíncrona, para que a troca por `$fetch` não mude os
      consumidores.
- [ ] Um único ponto de configuração para alternar entre fixtures e API real.

**Critérios de aceite**
- [ ] `pnpm build` passa com `typescript` sem erros.
- [ ] Nenhum componente importa fixture diretamente — só via composable.
- [ ] Testes Jest dos composables (filtro por modalidade, busca por id,
      lista vazia).

**Depende de:** —
<!--/issue-->

## M2 — Autenticação e Acesso

<!--issue-->
### CONF-04 · Tela de login do cartola
<!--meta labels=auth,ui,P0 milestone=M2-->

**Contexto.** Acesso de usuários credenciados via username e password.

**Escopo**
- [ ] Página `/login` usando o layout `auth`, com card Materialize, inputs
      flutuantes e identidade visual do Confrontos.
- [ ] Validação de campos obrigatórios e feedback de erro de credencial.
- [ ] Estado de carregamento no botão durante o envio.
- [ ] Link "esqueci minha senha" como placeholder (rota ainda não implementada).

**Critérios de aceite**
- [ ] Submit com campos vazios não dispara autenticação e mostra erro por campo.
- [ ] Credencial inválida exibe mensagem sem limpar o username digitado.
- [ ] Credencial válida (fixture) redireciona para `/painel`.
- [ ] Teste Jest da validação; spec Cypress do fluxo de sucesso e de falha.

**Depende de:** CONF-02, CONF-03
<!--/issue-->

<!--issue-->
### CONF-05 · Sessão do cartola, rotas protegidas e logout
<!--meta labels=auth,P0 milestone=M2-->

**Escopo**
- [ ] Composable `useAuth` com estado do cartola logado, `login()`, `logout()`
      e persistência da sessão entre recarregamentos.
- [ ] Middleware global protegendo todas as rotas exceto `/login`, com
      redirecionamento que preserva o destino original.
- [ ] Menu de conta na navbar (avatar → nome do cartola → Sair).

**Critérios de aceite**
- [ ] Acessar `/painel` sem sessão redireciona para `/login` e, após entrar,
      leva ao `/painel` pretendido.
- [ ] Recarregar a página mantém a sessão.
- [ ] Logout limpa a sessão e bloqueia o botão "voltar" do navegador de
      reexibir conteúdo protegido.
- [ ] Spec Cypress cobrindo redirecionamento, persistência e logout.

**Depende de:** CONF-04
<!--/issue-->

## M3 — Gestão Multiequipes

<!--issue-->
### CONF-06 · Painel do cartola com as equipes do usuário
<!--meta labels=teams,ui,P0 milestone=M3-->

**Contexto.** O diferencial do produto: uma conta administra várias equipes de
esportes diferentes. O painel é o ponto central dessa multigestão.

**Escopo**
- [ ] Página `/painel` listando as equipes do cartola em cards com brasão, nome,
      modalidade, categoria/sexo e região.
- [ ] Cada card resume: posição no ranking da modalidade, próximo confronto e
      desafios pendentes.
- [ ] Agrupamento ou filtro por modalidade quando o cartola tem times em mais de
      um esporte.
- [ ] Estado vazio com FAB/CTA para "Criar minha primeira equipe".

**Critérios de aceite**
- [ ] Cartola com times em três modalidades vê os três, visualmente distintos
      pela cor de acento da modalidade.
- [ ] Cartola sem equipes vê o estado vazio, não uma lista em branco.
- [ ] Clicar num card abre o perfil daquele clube.
- [ ] Teste Jest com fixtures de 0, 1 e N equipes.

**Depende de:** CONF-05
<!--/issue-->

<!--issue-->
### CONF-07 · Seletor de equipe ativa na navbar
<!--meta labels=teams,ui,P1 milestone=M3-->

**Contexto.** A alternância entre equipes precisa ser fluida: o resto do app
(rodada, desafios, elenco) reage à equipe em administração.

**Escopo**
- [ ] Dropdown Materialize na navbar com as equipes do cartola (brasão + nome +
      modalidade).
- [ ] Composable `useEquipeAtiva` com persistência da escolha.
- [ ] Páginas dependentes de contexto (`/rodada`, desafios) passam a refletir a
      equipe ativa.

**Critérios de aceite**
- [ ] Trocar de equipe atualiza `/rodada` sem recarregar a página inteira.
- [ ] A equipe ativa sobrevive a recarregamento e a navegação direta por URL.
- [ ] Cartola com uma única equipe não vê seletor redundante (ou vê desabilitado).
- [ ] Teste Jest da persistência e da reatividade dos consumidores.

**Depende de:** CONF-06
<!--/issue-->

<!--issue-->
### CONF-08 · Cadastro e edição de equipe
<!--meta labels=teams,ui,P0 milestone=M3-->

**Escopo**
- [ ] Formulário em etapas em `/times/nova` (e reuso em `/times/:id/editar`):
      1. **Identidade** — nome oficial, brasão (upload/preview), cores oficiais,
         data de fundação.
      2. **Segmentação** — modalidade, sexo, categoria, tipo/estilo de jogo.
      3. **Região** — bairro, cidade, UF.
      4. **Mando de jogo** — estádio/ginásio (nome e endereço).
- [ ] Validação por etapa, com navegação para frente e para trás sem perder dados.
- [ ] Preview do card do clube antes de confirmar.
- [ ] Limites de upload do brasão (formato e tamanho) com mensagem clara.

**Critérios de aceite**
- [ ] Não é possível avançar de etapa com campo obrigatório inválido.
- [ ] Voltar uma etapa preserva o que já foi preenchido.
- [ ] Ao concluir, a equipe aparece no `/painel` e no radar de equipes.
- [ ] Edição carrega os valores atuais e só persiste ao confirmar.
- [ ] Teste Jest da validação por etapa; spec Cypress do cadastro completo.

**Depende de:** CONF-06
<!--/issue-->

## M4 — Radar e Matchmaking Regional

<!--issue-->
### CONF-09 · Radar de equipes associadas (listagem)
<!--meta labels=matchmaking,ui,P0 milestone=M4-->

**Escopo**
- [ ] Página `/radar` listando as equipes da plataforma em cards com brasão,
      nome, modalidade, região e tipo de equipe.
- [ ] Paginação ou scroll infinito para listas grandes.
- [ ] Estados de carregamento (skeleton), lista vazia e erro.
- [ ] Ação primária no card: **Desafiar**; secundária: ver perfil.

**Critérios de aceite**
- [ ] A própria equipe ativa não aparece como oponente possível.
- [ ] Card sem brasão cadastrado mostra placeholder, não imagem quebrada.
- [ ] Lista de 100+ fixtures rola sem travar.
- [ ] Teste Jest da listagem e do estado vazio.

**Depende de:** CONF-03, CONF-02
<!--/issue-->

<!--issue-->
### CONF-10 · Filtros de busca de oponentes
<!--meta labels=matchmaking,P0 milestone=M4-->

**Escopo**
- [ ] Filtros: modalidade (futebol/vôlei/basquete), nome, localização (bairro,
      cidade, UF), tipo/estilo de equipe, categoria e sexo.
- [ ] Busca por nome com _debounce_; combinação de filtros em `AND`.
- [ ] Filtros refletidos na query string (URL compartilhável) e restaurados ao
      abrir o link.
- [ ] Botão "limpar filtros" e contador de resultados.

**Critérios de aceite**
- [ ] Filtrar por modalidade nunca retorna equipe de outro esporte.
- [ ] Recarregar a página com filtros na URL reproduz exatamente a mesma lista.
- [ ] Combinação sem resultados mostra estado vazio com sugestão de ampliar a
      busca.
- [ ] Testes Jest da função de filtro (casos: acento, caixa, parcial, vazio).

**Depende de:** CONF-09
<!--/issue-->

<!--issue-->
### CONF-11 · Ordenação por proximidade via geolocalização
<!--meta labels=matchmaking,P1 milestone=M4-->

**Contexto.** A rivalidade local é o coração do matchmaking: o cartola precisa
achar quem está perto.

**Escopo**
- [ ] Pedir permissão de geolocalização do navegador, com fluxo alternativo
      manual (escolher cidade/UF) quando negada ou indisponível.
- [ ] Cálculo de distância (Haversine) entre a região do cartola e das equipes.
- [ ] Ordenação "mais próximos primeiro" e filtro por raio (ex.: 5/15/50 km).
- [ ] Exibir a distância no card do oponente.

**Critérios de aceite**
- [ ] Permissão negada não quebra o radar: cai no modo manual com aviso claro.
- [ ] Equipes sem coordenadas cadastradas aparecem ao final, não são descartadas.
- [ ] Teste Jest do cálculo de distância com pares de coordenadas conhecidos.

**Depende de:** CONF-10
<!--/issue-->

<!--issue-->
### CONF-12 · Enviar desafio de amistoso
<!--meta labels=matchmaking,P1 milestone=M4-->

**Escopo**
- [ ] Modal de desafio a partir do radar ou do perfil do clube: equipe
      desafiante (equipe ativa), oponente, data/hora, local de mando e mensagem.
- [ ] Validação: modalidade e categoria compatíveis, data futura, sem conflito
      com confronto já agendado.
- [ ] Confirmação com resumo e feedback (toast Materialize).
- [ ] O desafio aparece como "pendente" na agenda das duas equipes.

**Critérios de aceite**
- [ ] Desafio entre modalidades diferentes é bloqueado com mensagem explícita.
- [ ] Data no passado é rejeitada.
- [ ] Desafio duplicado para o mesmo oponente/data é impedido.
- [ ] Teste Jest das regras de validação; spec Cypress do envio.

**Depende de:** CONF-09, CONF-07
<!--/issue-->

<!--issue-->
### CONF-13 · Caixa de desafios: aceitar e recusar
<!--meta labels=matchmaking,ui,P1 milestone=M4-->

**Escopo**
- [ ] Página `/desafios` com abas **Recebidos**, **Enviados** e **Histórico**.
- [ ] Ações aceitar / recusar / cancelar, com contraproposta de data ou local.
- [ ] Badge de pendências na navbar e no card do painel.
- [ ] Aceite move o desafio para a agenda de próximas partidas das duas equipes.

**Critérios de aceite**
- [ ] Aceitar remove o desafio de "Recebidos" e cria a partida agendada.
- [ ] Recusar registra o motivo (opcional) e move para o histórico.
- [ ] O badge de pendências zera quando não há desafios recebidos.
- [ ] Teste Jest das transições de estado do desafio.

**Depende de:** CONF-12
<!--/issue-->

## M5 — Perfil do Clube

<!--issue-->
### CONF-14 · Página pública do clube: identidade e segmentação
<!--meta labels=club-profile,ui,P0 milestone=M5-->

**Contexto.** A "vitrine" do time, acessível por link e usada na decisão de
desafiar ou não.

**Escopo**
- [ ] Página `/times/:id` com cabeçalho institucional: brasão, nome oficial,
      cartola responsável, data de fundação, cores oficiais e região.
- [ ] Bloco de segmentação: modalidade, sexo e categoria.
- [ ] Local de mando (estádio/ginásio) com nome e endereço.
- [ ] Organização do conteúdo em abas ou seções: Visão geral, Elenco,
      Estatísticas, Avaliações, Confrontos.
- [ ] Meta tags (título, descrição, imagem do brasão) para compartilhamento.
- [ ] Botão **Desafiar** visível para outros cartolas; botão **Editar** para o
      dono da equipe.

**Critérios de aceite**
- [ ] As cores oficiais do clube aparecem no cabeçalho sem quebrar contraste de
      texto.
- [ ] Id inexistente retorna 404 tratado, não erro de runtime.
- [ ] Dono vê "Editar" e não vê "Desafiar"; visitante vê o inverso.
- [ ] Teste Jest da renderização e da regra dono/visitante.

**Depende de:** CONF-03, CONF-02
<!--/issue-->

<!--issue-->
### CONF-15 · Gestão de elenco
<!--meta labels=club-profile,teams,P1 milestone=M5-->

**Escopo**
- [ ] Aba Elenco listando os atletas reais vinculados (nome, posição/função,
      número, foto).
- [ ] Vincular atleta (busca na base) e desvincular, restrito ao cartola dono.
- [ ] Agrupamento por posição adequado à modalidade (linha/goleiro no futebol,
      levantador/oposto no vôlei, armador/pivô no basquete).
- [ ] Limites de elenco por modalidade validados.

**Critérios de aceite**
- [ ] Visitante vê o elenco em modo leitura, sem ações de edição.
- [ ] Posições oferecidas mudam conforme a modalidade da equipe.
- [ ] Exceder o limite de elenco é bloqueado com mensagem clara.
- [ ] Elenco vazio mostra estado vazio com CTA para o dono.
- [ ] Teste Jest do mapa modalidade → posições e do limite.

**Depende de:** CONF-14
<!--/issue-->

<!--issue-->
### CONF-16 · Estatísticas e ranking do clube
<!--meta labels=club-profile,P1 milestone=M5-->

**Escopo**
- [ ] Aba Estatísticas com posição no ranking geral da respectiva modalidade,
      aproveitamento, saldo e série recente (V/E/D).
- [ ] Destaques **maiores vitórias** e **piores derrotas**, com adversário,
      placar e data.
- [ ] Ranking sempre calculado dentro da modalidade — nunca cruzando esportes.

**Critérios de aceite**
- [ ] Equipe de vôlei é ranqueada só contra equipes de vôlei.
- [ ] Equipe sem confrontos disputados mostra "sem histórico", não posição 0 nem
      divisão por zero.
- [ ] Empates de pontuação usam critério de desempate documentado e estável.
- [ ] Testes Jest do cálculo com fixtures: sem jogos, um jogo, empates.

**Depende de:** CONF-14
<!--/issue-->

<!--issue-->
### CONF-17 · Avaliações entre cartolas (reviews)
<!--meta labels=club-profile,P2 milestone=M5-->

**Contexto.** Reputação é o que sustenta o agendamento entre desconhecidos.

**Escopo**
- [ ] Aba Avaliações: nota média, distribuição e lista de reviews com autor,
      nota, comentário e data.
- [ ] Enviar avaliação, permitido apenas a quem já enfrentou a equipe e uma vez
      por confronto.
- [ ] Ordenação (mais recentes / melhor nota) e paginação.
- [ ] Ação de denunciar avaliação abusiva.

**Critérios de aceite**
- [ ] Cartola que nunca enfrentou a equipe não consegue avaliar.
- [ ] Segunda avaliação para o mesmo confronto é bloqueada.
- [ ] Nenhuma avaliação → mostra "ainda sem avaliações", não nota 0.
- [ ] O cartola não pode avaliar a própria equipe.
- [ ] Teste Jest das regras de elegibilidade e da média.

**Depende de:** CONF-16
<!--/issue-->

<!--issue-->
### CONF-18 · Histórico de confrontos e agenda de partidas
<!--meta labels=club-profile,P1 milestone=M5-->

**Escopo**
- [ ] Aba Confrontos com **próximas partidas** (data, hora, oponente, local,
      mando) e **histórico** (placar e resultado).
- [ ] Filtro por período e por competição/amistoso.
- [ ] Link para o perfil do oponente em cada linha.
- [ ] Indicação de mando de campo (casa/fora).

**Critérios de aceite**
- [ ] Partidas futuras aparecem em ordem crescente de data; histórico em ordem
      decrescente.
- [ ] Amistosos aceitos em `CONF-13` aparecem na agenda.
- [ ] Nenhuma partida → estados vazios distintos para agenda e histórico.
- [ ] Teste Jest da ordenação e da separação passado/futuro.

**Depende de:** CONF-14
<!--/issue-->

## M6 — Central de Competições

<!--issue-->
### CONF-19 · Jogos da rodada por modalidade
<!--meta labels=competitions,ui,P0 milestone=M6-->

**Escopo**
- [ ] Página `/rodada` com os confrontos da rodada atual da equipe ativa
      (ex.: "Jogos da Rodada 23"), segmentada por esporte.
- [ ] Navegação entre rodadas (anterior/próxima) com limites nas pontas.
- [ ] Card de confronto: brasões, nomes, placar ou horário, local e status
      (agendado, em andamento, encerrado).
- [ ] Destaque do confronto da equipe ativa.

**Critérios de aceite**
- [ ] Trocar a equipe ativa entre modalidades troca a rodada exibida.
- [ ] Não é possível navegar antes da rodada 1 nem além da última.
- [ ] Rodada sem jogos mostra estado vazio.
- [ ] Teste Jest da navegação entre rodadas e da segmentação por modalidade.

**Depende de:** CONF-07
<!--/issue-->

<!--issue-->
### CONF-20 · Tabela de classificação
<!--meta labels=competitions,P1 milestone=M6-->

**Escopo**
- [ ] Classificação da competição da equipe ativa: posição, pontos, jogos,
      V/E/D, saldo e aproveitamento.
- [ ] Colunas adaptadas à modalidade (sets no vôlei, cestas no basquete, gols no
      futebol).
- [ ] Destaque da linha da equipe ativa; tabela com scroll horizontal no mobile.
- [ ] Critérios de desempate exibidos ao usuário.

**Critérios de aceite**
- [ ] O vôlei não exibe coluna de empate quando a modalidade não admite empate.
- [ ] Ordenação aplica os critérios de desempate na ordem documentada.
- [ ] A tabela não provoca scroll horizontal na página, só no próprio container.
- [ ] Teste Jest da ordenação, incluindo empate em todos os critérios.

**Depende de:** CONF-19
<!--/issue-->

<!--issue-->
### CONF-21 · Resultados em tempo real
<!--meta labels=competitions,P2 milestone=M6-->

**Escopo**
- [ ] Atualização automática de placar e status dos jogos em andamento
      (polling com intervalo configurável, isolado num composable para permitir
      troca por SSE/WebSocket).
- [ ] Indicador visual de "ao vivo" e horário da última atualização.
- [ ] Pausar atualização quando a aba está em background.
- [ ] Recuperação silenciosa de falha de rede, com aviso após N tentativas.

**Critérios de aceite**
- [ ] Placar muda na tela sem recarregar a página.
- [ ] Aba em background não dispara requisições.
- [ ] Falha de rede não limpa o placar já exibido.
- [ ] Teste Jest com temporizadores falsos cobrindo intervalo, pausa e retomada.

**Depende de:** CONF-19
<!--/issue-->

## M7 — Qualidade e CI

<!--issue-->
### CONF-22 · Pipeline de CI no GitHub Actions
<!--meta labels=infra,test,P1 milestone=M7-->

**Escopo**
- [ ] Workflow em push e pull request: instalar com pnpm (cache), `pnpm build`,
      `pnpm test`, `pnpm test:e2e` contra o preview.
- [ ] Job de verificação de tipos.
- [ ] Artefatos de falha do Cypress (screenshots e vídeos) anexados ao run.
- [ ] Documentar no README como reproduzir o pipeline localmente.

**Critérios de aceite**
- [ ] PR com teste quebrado falha o check.
- [ ] O pipeline completo roda em menos de 10 minutos.
- [ ] Cache de dependências reduz o tempo em execuções seguintes.

**Depende de:** CONF-01
<!--/issue-->

<!--issue-->
### CONF-23 · Suíte E2E dos fluxos críticos
<!--meta labels=test,P1 milestone=M7-->

**Escopo**
- [ ] Specs Cypress cobrindo: login → painel; criar equipe; buscar oponente com
      filtros; enviar e aceitar desafio; consultar rodada e classificação.
- [ ] Comandos customizados (`cy.login()`, `cy.comEquipe()`) e seed de fixtures
      por teste.
- [ ] Substituir o `welcome.cy.ts` quando a home deixar de ser a página de
      boas-vindas.

**Critérios de aceite**
- [ ] Suíte verde em execução local e no CI.
- [ ] Nenhuma dependência de ordem entre specs.
- [ ] Nenhum `cy.wait` com tempo fixo — só espera por estado observável.

**Depende de:** CONF-13, CONF-19
<!--/issue-->

<!--issue-->
### CONF-24 · Acessibilidade e responsividade
<!--meta labels=ui,P2 milestone=M7-->

**Escopo**
- [ ] Revisar navegação por teclado e foco visível em navbar, sidenav, modais e
      formulários.
- [ ] Rótulos e `aria-*` em inputs, botões de ícone e badges de status.
- [ ] Contraste mínimo AA, inclusive nos cabeçalhos que usam as cores do clube.
- [ ] Conferir os breakpoints do Materialize em 360px, 768px e 1440px.

**Critérios de aceite**
- [ ] Fluxo de login e de desafio completáveis apenas com teclado.
- [ ] Nenhum ícone-botão sem nome acessível.
- [ ] Nenhuma página com scroll horizontal em 360px.
- [ ] Auditoria de acessibilidade sem violações críticas nas páginas
      principais.

**Depende de:** CONF-14, CONF-19
<!--/issue-->
