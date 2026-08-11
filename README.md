# Confrontos 🏆

Fantasy game multiesportivo de gestão de equipes com matchmaking regional. O
usuário é um **cartola**: cria e administra várias equipes — de **futebol**,
**vôlei** e **basquete** ao mesmo tempo —, disputa ligas oficiais, procura
oponentes na sua região e marca amistosos.

> O código e a interface do aplicativo estão em inglês (`Team`, `Match`,
> `Challenge`, rotas `/dashboard`, `/teams`, `/radar`, `/round`, `/challenges`).
> Este README é a única peça do repositório em português.

## Rodando o projeto

Com Node e pnpm na máquina:

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

Ou sem instalar nada além do Docker:

```bash
docker compose up dev            # servidor de desenvolvimento com hot reload
docker compose up app            # build de produção servido pelo Nitro
docker compose run --rm test     # verificação de tipos + testes unitários
docker compose run --rm cypress  # testes de ponta a ponta contra o serviço `app`
```

Comandos disponíveis:

| Comando | O que faz |
|---|---|
| `pnpm build` / `pnpm preview` | build de produção e preview local |
| `pnpm typecheck` | verificação de tipos (`vue-tsc`) |
| `pnpm test` | testes unitários e de componente (Jest) |
| `pnpm test:e2e` | testes de ponta a ponta (Cypress, precisa do app servindo) |

### Acesso de demonstração

Não existe backend: a base é semeada por fixtures e persiste no `localStorage`
do navegador. As credenciais ficam à vista de propósito — senha `confrontos`
para todos:

| Usuário | Perfil |
|---|---|
| `walace` | 3 equipes, uma por modalidade (melhor caminho para conhecer o app) |
| `bruno`, `carla`, `diego` | 2–3 equipes cada, úteis para testar o ponto de vista de visitante |
| `ana` | 2 equipes de futebol |
| `rookie` | nenhuma equipe — exercita o onboarding e os estados vazios |

Para voltar às fixtures originais, limpe o `localStorage` do site (chaves
`confrontos:*`).

## Funcionalidades

**Acesso e multigestão.** Login com validação de campos e sessão persistida;
rotas protegidas com retorno ao destino original. O painel do cartola
(*Dashboard*) lista todas as suas equipes com ranking, próximo jogo, desafios
pendentes e série de resultados, e a navbar tem um seletor de **equipe ativa**
que muda o contexto do resto do app.

**Cadastro de equipe.** Formulário em quatro etapas (identidade, segmentação,
região, mando de jogo) com validação por etapa, upload de brasão com limite de
formato/tamanho, cores oficiais e prévia do card antes de confirmar.

**Radar de oponentes** (*Find Opponents*). Busca de equipes associadas com
filtros de modalidade, nome, bairro/cidade/UF, tipo de equipe, categoria e sexo
— todos refletidos na query string, então o link da busca é compartilhável.
Ordenação por proximidade via geolocalização do navegador, com caminho manual
(bairro de referência) quando a permissão é negada, e filtro por raio.

**Desafios** (*Challenges*). Envio de convite de amistoso com data, local e
mensagem, validado contra modalidade/categoria incompatível, data no passado,
duplicidade e conflito de horário. A caixa de desafios tem recebidos, enviados e
histórico, com aceitar, recusar (com motivo), cancelar e contrapropor data/local.
Aceitar cria o amistoso na agenda das duas equipes.

**Perfil do clube.** Vitrine pública (acessível sem sessão) com identidade,
segmentação, ginásio de mando, ranking na modalidade, elenco agrupado pelas
posições do esporte, estatísticas com maiores vitórias e piores derrotas,
avaliações entre cartolas e agenda/histórico de confrontos.

**Central de competições** (*Current Round*). Jogos da rodada da equipe ativa com
navegação entre rodadas, destaque do próprio confronto, placar ao vivo (pausado
quando a aba sai de foco) e classificação adaptada ao esporte — vôlei e basquete
não exibem coluna de empate, e a unidade do placar muda entre gols, sets e cestas.

## Arquitetura

```
app/
  types/         contrato de domínio (o que um backend futuro precisa devolver)
  data/          regras por modalidade, fixtures e camada de dados (o "banco")
  utils/         lógica pura e testável: classificação, geo, validações, texto
  composables/   acesso a dados e estado (auth, equipes, desafios, ao vivo…)
  components/    UI reutilizável (cards, brasão, tabela, modal, formulários)
  pages/         rotas; layouts/ e middleware/ completam a navegação
```

Três decisões que explicam o resto do código:

1. **Modalidade é dado, não código duplicado.** Pontuação, posições, limite de
   elenco, rótulos de placar e critérios de desempate vivem em
   `app/data/rules.ts`. Ranking e classificação nunca cruzam esportes.
2. **Nada de fixture dentro de componente.** Tudo passa pelos composables, que
   têm assinatura assíncrona. Trocar por HTTP é reimplementar os composables —
   o resto do app não muda.
3. **SPA (`ssr: false`) enquanto o estado mora no `localStorage`.** Renderizar no
   servidor mostraria as fixtures e depois trocaria pelo estado do navegador
   (divergência de hidratação, sessão perdida a cada recarregamento). Com uma API
   real, basta religar `ssr: true`.

O design system é o **MaterializeCSS** (fork `@materializecss/materialize` v2,
sem jQuery), com os tokens do projeto em `app/assets/css/tokens.css` — incluindo
uma cor de acento por modalidade. Fonte Roboto e Material Icons são servidos
pelo próprio app, sem CDN externo. Os componentes JS do Materialize (sidenav,
dropdown, modal, toast) são inicializados em `onMounted`.

## Testes

- **Unitários e de componente** (`pnpm test`): a lógica pura de `app/utils` —
  classificação e desempate, estatísticas, distância geográfica, filtros do
  radar, validação de desafio, elegibilidade de avaliação, regras de elenco —
  mais a integridade referencial das fixtures e os componentes de identidade
  visual.
- **Ponta a ponta** (`pnpm test:e2e`): acesso e sessão, painel multiequipes e
  cadastro de equipe, radar com filtros, desafios, perfil do clube e rodada.
  Selecionam elementos por `data-cy`.

## Documentação

- [`docs/BACKLOG.md`](docs/BACKLOG.md) — backlog original, em formato de issues.
- [`docs/IMPLEMENTATION.md`](docs/IMPLEMENTATION.md) — de cada item do backlog
  para o código e os testes que o cobrem.
- [`scripts/create-github-issues.sh`](scripts/create-github-issues.sh) — publica
  o backlog como issues no GitHub (dry-run por padrão).
