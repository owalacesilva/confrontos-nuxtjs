<script setup lang="ts">
import { rotuloModalidade } from '~/data/regras'

/**
 * Cabeçalho horizontal fixo: acesso a todos os módulos sem cobrir a área de
 * trabalho. Abaixo de 600px colapsa no sidenav.
 */
const route = useRoute()
const { cartola, autenticado, logout } = useAuth()
const { minhasEquipes } = useEquipes()
const { equipeAtiva, definirEquipeAtiva, podeAlternar } = useEquipeAtiva()
const { pendencias } = useDesafios()
const { $materialize } = useNuxtApp()

const itens = [
  { rotulo: 'Painel Geral', curto: 'Painel', para: '/painel', icone: 'dashboard' },
  { rotulo: 'Meus Times', curto: 'Times', para: '/times', icone: 'shield' },
  { rotulo: 'Buscar Oponentes', curto: 'Radar', para: '/radar', icone: 'travel_explore' },
  { rotulo: 'Rodada Atual', curto: 'Rodada', para: '/rodada', icone: 'emoji_events' },
]

function ehAtivo(para: string): boolean {
  return route.path === para || route.path.startsWith(`${para}/`)
}

const sidenavEl = ref<HTMLElement | null>(null)
const gatilhoEquipes = ref<HTMLElement | null>(null)
const gatilhoConta = ref<HTMLElement | null>(null)

interface Descartavel {
  destroy: () => void
}

let sidenav: (Descartavel & { close: () => void }) | null = null
const dropdowns: Descartavel[] = []

// Componentes JS do Materialize precisam de um elemento no DOM: só em onMounted.
onMounted(() => {
  if (sidenavEl.value) {
    sidenav = $materialize.Sidenav.init(sidenavEl.value, { edge: 'left' })
  }
  for (const gatilho of [gatilhoEquipes.value, gatilhoConta.value]) {
    if (!gatilho) continue
    dropdowns.push(
      $materialize.Dropdown.init(gatilho, { constrainWidth: false, coverTrigger: false }),
    )
  }
})

onBeforeUnmount(() => {
  sidenav?.destroy()
  for (const instancia of dropdowns) instancia.destroy()
})

// Navegar fecha o menu lateral — senão ele fica aberto sobre a tela nova.
watch(() => route.fullPath, () => sidenav?.close())

async function sair(): Promise<void> {
  logout()
  await navigateTo('/login')
}

function alternarEquipe(id: string): void {
  definirEquipeAtiva(id)
}
</script>

<template>
  <header>
    <div class="navbar-fixed">
      <nav class="nav-confrontos" aria-label="Navegação principal">
        <div class="nav-wrapper container">
          <NuxtLink :to="autenticado ? '/painel' : '/login'" class="brand-logo">
            <i class="material-icons" aria-hidden="true">emoji_events</i>
            Confrontos
          </NuxtLink>

          <a
            v-if="autenticado"
            href="#menu-lateral"
            data-target="menu-lateral"
            class="sidenav-trigger hide-on-med-and-up"
            aria-label="Abrir menu de navegação"
          >
            <i class="material-icons" aria-hidden="true">menu</i>
          </a>

          <ul v-if="autenticado" class="right hide-on-small-only">
            <li v-for="item in itens" :key="item.para" :class="{ 'nav-item': true, ativo: ehAtivo(item.para) }">
              <NuxtLink :to="item.para" :aria-current="ehAtivo(item.para) ? 'page' : undefined">
                <i class="material-icons hide-on-med-and-down" aria-hidden="true">{{ item.icone }}</i>
                {{ item.curto }}
              </NuxtLink>
            </li>

            <li :class="{ 'nav-item': true, ativo: ehAtivo('/desafios') }">
              <NuxtLink to="/desafios" :aria-current="ehAtivo('/desafios') ? 'page' : undefined">
                <i class="material-icons" aria-hidden="true">sports_kabaddi</i>
                <span class="hide-on-med-and-down">Desafios</span>
                <span v-if="pendencias > 0" class="badge-pendencias" :aria-label="`${pendencias} desafios aguardando resposta`">
                  {{ pendencias }}
                </span>
              </NuxtLink>
            </li>

            <li v-if="equipeAtiva">
              <a
                ref="gatilhoEquipes"
                class="dropdown-trigger"
                href="#menu-equipes"
                data-target="menu-equipes"
                :aria-label="`Equipe em administração: ${equipeAtiva.nome}. Trocar de equipe`"
              >
                <BrasaoEquipe :equipe="equipeAtiva" :tamanho="28" class="brasao-mini" />
                <span class="hide-on-med-and-down">{{ equipeAtiva.nome }}</span>
                <i v-if="podeAlternar" class="material-icons right" aria-hidden="true">arrow_drop_down</i>
              </a>
            </li>

            <li>
              <a
                ref="gatilhoConta"
                class="dropdown-trigger"
                href="#menu-conta"
                data-target="menu-conta"
                :aria-label="`Conta de ${cartola?.nome}`"
              >
                <i class="material-icons" aria-hidden="true">account_circle</i>
                <i class="material-icons right hide-on-med-and-down" aria-hidden="true">arrow_drop_down</i>
              </a>
            </li>
          </ul>

          <ul v-else class="right">
            <li><NuxtLink to="/login">Entrar</NuxtLink></li>
          </ul>
        </div>
      </nav>
    </div>

    <!-- Menu de equipe ativa -->
    <ul id="menu-equipes" class="dropdown-content menu-equipes">
      <li v-if="!podeAlternar" class="grey-text" style="padding: 10px 16px">
        Você administra só esta equipe.
      </li>
      <li v-for="equipe in minhasEquipes" :key="equipe.id">
        <a
          class="item-equipe"
          href="#"
          :aria-current="equipe.id === equipeAtiva?.id ? 'true' : undefined"
          @click.prevent="alternarEquipe(equipe.id)"
        >
          <BrasaoEquipe :equipe="equipe" :tamanho="30" />
          <span class="rotulo">
            {{ equipe.nome }}
            <small>{{ rotuloModalidade(equipe.modalidade) }}</small>
          </span>
          <i v-if="equipe.id === equipeAtiva?.id" class="material-icons" aria-hidden="true">check</i>
        </a>
      </li>
      <li class="divider" tabindex="-1" />
      <li><NuxtLink to="/times/nova"><i class="material-icons">add</i>Criar equipe</NuxtLink></li>
    </ul>

    <!-- Menu da conta -->
    <ul id="menu-conta" class="dropdown-content">
      <li class="grey-text" style="padding: 10px 16px; line-height: 1.3">
        <strong class="black-text">{{ cartola?.nome }}</strong><br>
        <small>@{{ cartola?.username }}</small>
      </li>
      <li class="divider" tabindex="-1" />
      <li><NuxtLink to="/times">Meus times</NuxtLink></li>
      <li><NuxtLink to="/desafios">Desafios</NuxtLink></li>
      <li class="divider" tabindex="-1" />
      <li><a href="#" @click.prevent="sair">Sair</a></li>
    </ul>

    <!-- Menu lateral (telas estreitas) -->
    <ul id="menu-lateral" ref="sidenavEl" class="sidenav">
      <li>
        <div class="user-view" style="padding: 20px 16px; background: var(--superficie-alt)">
          <strong>{{ cartola?.nome }}</strong>
          <div v-if="equipeAtiva" style="display: flex; align-items: center; gap: 8px; margin-top: 10px">
            <BrasaoEquipe :equipe="equipeAtiva" :tamanho="32" />
            <span>{{ equipeAtiva.nome }}</span>
          </div>
        </div>
      </li>
      <li v-for="item in itens" :key="`lateral-${item.para}`">
        <NuxtLink :to="item.para" :class="{ ativo: ehAtivo(item.para) }">
          <i class="material-icons" aria-hidden="true">{{ item.icone }}</i>{{ item.rotulo }}
        </NuxtLink>
      </li>
      <li>
        <NuxtLink to="/desafios" :class="{ ativo: ehAtivo('/desafios') }">
          <i class="material-icons" aria-hidden="true">sports_kabaddi</i>Desafios
          <span v-if="pendencias > 0" class="badge-pendencias">{{ pendencias }}</span>
        </NuxtLink>
      </li>
      <li class="divider" tabindex="-1" />
      <li v-for="equipe in minhasEquipes" :key="`sel-${equipe.id}`">
        <a href="#" @click.prevent="alternarEquipe(equipe.id)">
          <BrasaoEquipe :equipe="equipe" :tamanho="26" class="brasao-mini" />
          {{ equipe.nome }}
        </a>
      </li>
      <li class="divider" tabindex="-1" />
      <li><a href="#" @click.prevent="sair"><i class="material-icons" aria-hidden="true">logout</i>Sair</a></li>
    </ul>
  </header>
</template>
