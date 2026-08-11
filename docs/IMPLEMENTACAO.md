# Implementação — de backlog para código

Mapa de cada item de [`BACKLOG.md`](BACKLOG.md) para os arquivos que o
implementam e os testes que o cobrem. Todos os 24 itens estão implementados.

## M1 — Fundação de UI

| Item | Arquivos | Testes |
|---|---|---|
| **CONF-01** MaterializeCSS | `nuxt.config.ts` (css: Materialize v2 + Roboto + Material Icons locais), `app/plugins/materialize.client.ts`, `app/assets/css/tokens.css`, `app/types/materialize.d.ts` | `pnpm build`, `pnpm typecheck` |
| **CONF-02** Navbar fixa e layout | `app/components/AppNavbar.vue`, `app/layouts/default.vue`, `app/layouts/auth.vue`, `app/app.vue` | `cypress/e2e/acesso.cy.ts`, `perfil-clube.cy.ts` |
| **CONF-03** Domínio e fixtures | `app/types/index.ts`, `app/data/regras.ts`, `app/data/fixtures.ts`, `app/data/db.ts`, `app/composables/*` | `test/data/fixtures.test.ts` (integridade referencial, determinismo) |

## M2 — Autenticação e Acesso

| Item | Arquivos | Testes |
|---|---|---|
| **CONF-04** Tela de login | `app/pages/login.vue` | `cypress/e2e/acesso.cy.ts` (campos vazios, credencial inválida preservando usuário, sucesso) |
| **CONF-05** Sessão e rotas protegidas | `app/composables/useAuth.ts`, `app/middleware/auth.global.ts`, `app/plugins/persistencia.client.ts`, menu de conta em `AppNavbar.vue` | `cypress/e2e/acesso.cy.ts` (redirecionamento com retorno, persistência no reload, logout) |

## M3 — Gestão Multiequipes

| Item | Arquivos | Testes |
|---|---|---|
| **CONF-06** Painel do cartola | `app/pages/painel.vue`, `app/components/CardEquipe.vue`, `app/components/EstadoVazio.vue` | `cypress/e2e/painel-multiequipes.cy.ts` (3 modalidades, filtro, estado vazio do `novato`) |
| **CONF-07** Seletor de equipe ativa | `app/composables/useEquipeAtiva.ts`, `AppNavbar.vue` (dropdown), `app/pages/times/index.vue` | `painel-multiequipes.cy.ts` (trocar equipe troca a competição), `rodada.cy.ts` |
| **CONF-08** Cadastro e edição | `app/components/FormularioEquipe.vue`, `app/pages/times/nova.vue`, `app/pages/times/[id]/editar.vue`, `useEquipes.ts` | `painel-multiequipes.cy.ts` (validação por etapa, voltar preserva dados, cadastro completo) |

## M4 — Radar e Matchmaking Regional

| Item | Arquivos | Testes |
|---|---|---|
| **CONF-09** Radar (listagem) | `app/pages/radar.vue` (esqueleto de carregamento, paginação, exclusão da equipe ativa) | `cypress/e2e/radar.cy.ts` |
| **CONF-10** Filtros | `app/utils/radar.ts`, `app/components/FiltrosRadar.vue` | `test/utils/radar.test.ts` (acento, caixa, parcial, AND, ida e volta na query), `radar.cy.ts` |
| **CONF-11** Proximidade | `app/utils/geo.ts`, `app/composables/useGeolocalizacao.ts`, seção de fallback em `FiltrosRadar.vue` | `test/utils/geo.test.ts` (Haversine, sem-coordenada no fim, raio) |
| **CONF-12** Enviar desafio | `app/utils/desafio.ts`, `app/components/ModalDesafio.vue`, `app/composables/useDesafios.ts` | `test/utils/desafio.test.ts` (modalidade, categoria, data passada, duplicidade, conflito), `desafios.cy.ts` |
| **CONF-13** Caixa de desafios | `app/pages/desafios.vue`, `useDesafios.ts` (aceitar/recusar/cancelar/contrapropor), badge em `AppNavbar.vue` | `test/utils/desafio.test.ts` (classificação e pendências), `desafios.cy.ts` |

## M5 — Perfil do Clube

| Item | Arquivos | Testes |
|---|---|---|
| **CONF-14** Vitrine pública | `app/pages/times/[id]/index.vue`, `app/components/BrasaoEquipe.vue`, `ChipModalidade.vue`, rota pública em `auth.global.ts` | `cypress/e2e/perfil-clube.cy.ts` (sem sessão, dono vs visitante, 404, aba na URL) |
| **CONF-15** Elenco | `app/components/ListaElenco.vue`, `app/utils/elenco.ts`, `app/composables/useElenco.ts` | `test/utils/elenco.test.ts` (posições por modalidade, limite, número único), `perfil-clube.cy.ts` |
| **CONF-16** Estatísticas e ranking | `app/utils/tabela.ts`, aba de estatísticas em `times/[id]/index.vue`, `useConfrontos.ts` | `test/utils/tabela.test.ts` (sem jogos, um jogo, empates, ranking só na modalidade) |
| **CONF-17** Avaliações | `app/utils/avaliacao.ts`, `app/components/PainelAvaliacoes.vue`, `EstrelasNota.vue`, `useAvaliacoes.ts` | `test/utils/avaliacao.test.ts` (elegibilidade, média, denúncia) |
| **CONF-18** Agenda e histórico | `useConfrontos.ts` (`agendaDaEquipe`/`historicoDaEquipe`), `app/components/CardConfronto.vue`, aba de confrontos | `test/data/fixtures.test.ts` (status/placar coerentes), `perfil-clube.cy.ts` |

## M6 — Central de Competições

| Item | Arquivos | Testes |
|---|---|---|
| **CONF-19** Jogos da rodada | `app/pages/rodada.vue`, `app/composables/useCompeticoes.ts` | `cypress/e2e/rodada.cy.ts` (rodada atual, limites, destaque) |
| **CONF-20** Classificação | `app/components/TabelaClassificacao.vue`, `app/utils/tabela.ts`, `app/data/regras.ts` | `test/utils/tabela.test.ts`, `rodada.cy.ts` (vôlei sem coluna de empate) |
| **CONF-21** Tempo real | `app/composables/useAoVivo.ts`, barra de status em `rodada.vue` | `test/data/fixtures.test.ts` (existe jogo ao vivo), `rodada.cy.ts` |

## M7 — Qualidade e CI

| Item | Arquivos | Testes |
|---|---|---|
| **CONF-22** CI | `.github/workflows/ci.yml` (typecheck + jest + build; e2e em job separado com artefatos de falha), script `typecheck` | — |
| **CONF-23** Suíte E2E | `cypress/e2e/*.cy.ts`, `cypress/support/commands.ts` (`cy.entrar`, `cy.trocarEquipe`, `cy.sair`), atributos `data-cy` nas telas | a própria suíte |
| **CONF-24** A11y e responsivo | foco visível, skip link, `aria-*` e `aria-current` nas telas; `tokens.css` (breakpoints, `prefers-reduced-motion`, `.tabela-rolagem`) | verificação manual |

## O que ficou fora

- **Backend.** Não existe API: `app/data/db.ts` serve as fixtures em memória e o
  plugin `persistencia.client.ts` grava no `localStorage`. O contrato que um
  backend precisa cumprir está em `app/types/index.ts`.
- **Recuperação de senha.** O link existe na tela de login e avisa que não está
  disponível nesta versão.
- **Auditoria automatizada de acessibilidade.** A revisão de CONF-24 foi manual;
  não há job de axe/Lighthouse no CI.
