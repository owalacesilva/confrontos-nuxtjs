import { placarSimulado } from '~/data/fixtures'
import type { Confronto } from '~/types'

export interface OpcoesAoVivo {
  intervaloMs?: number
  /** Avisos ao usuário só depois de N falhas seguidas. */
  toleranciaFalhas?: number
}

/**
 * Placar ao vivo.
 *
 * O `buscar()` abaixo é o único ponto que um backend real substituiria (por
 * polling HTTP, SSE ou WebSocket) — o resto do contrato com a tela continua
 * igual: `ultimaAtualizacao`, `erro` e a pausa quando a aba sai de foco.
 */
export function useAoVivo(opcoes: OpcoesAoVivo = {}) {
  const intervaloMs = opcoes.intervaloMs ?? 6000
  const toleranciaFalhas = opcoes.toleranciaFalhas ?? 3

  const banco = useBanco()
  const ativo = ref(false)
  const pausado = ref(false)
  const ultimaAtualizacao = ref<string | null>(null)
  const falhasSeguidas = ref(0)
  const erro = ref<string | null>(null)

  let timer: ReturnType<typeof setInterval> | null = null

  const temJogoAoVivo = computed(() =>
    banco.value.confrontos.some((c) => c.status === 'ao_vivo'),
  )

  /** Aproxima o placar parcial do resultado final, um ponto por ciclo. */
  function avancar(confronto: Confronto): void {
    const alvo = placarSimulado(confronto.modalidade, confronto.id)
    const atual = confronto.placar ?? { mandante: 0, visitante: 0 }
    const passo = confronto.modalidade === 'basquete' ? 3 : 1

    const mandante = Math.min(alvo.mandante, atual.mandante + (atual.mandante < alvo.mandante ? passo : 0))
    const visitante = Math.min(alvo.visitante, atual.visitante + (atual.visitante < alvo.visitante ? passo : 0))

    confronto.placar = { mandante, visitante }
    if (mandante === alvo.mandante && visitante === alvo.visitante) {
      confronto.status = 'encerrado'
    }
  }

  async function buscar(): Promise<void> {
    // Sem backend: a "resposta" é a evolução determinística dos jogos ao vivo.
    for (const confronto of banco.value.confrontos) {
      if (confronto.status === 'ao_vivo') avancar(confronto)
    }
  }

  async function atualizar(): Promise<void> {
    try {
      await buscar()
      falhasSeguidas.value = 0
      erro.value = null
      ultimaAtualizacao.value = agora()
    } catch {
      falhasSeguidas.value += 1
      // Falha isolada é silenciosa: o placar exibido continua valendo.
      if (falhasSeguidas.value >= toleranciaFalhas) {
        erro.value = 'Não foi possível atualizar os placares. Tentando novamente…'
      }
    }
  }

  function agendar(): void {
    if (timer !== null) return
    timer = setInterval(() => {
      if (!pausado.value) void atualizar()
    }, intervaloMs)
  }

  function desagendar(): void {
    if (timer === null) return
    clearInterval(timer)
    timer = null
  }

  /** Aba em background não gasta requisição. */
  function aoMudarVisibilidade(): void {
    pausado.value = document.hidden
    if (document.hidden) desagendar()
    else if (ativo.value) {
      void atualizar()
      agendar()
    }
  }

  function iniciar(): void {
    if (ativo.value) return
    ativo.value = true
    pausado.value = typeof document !== 'undefined' ? document.hidden : false
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', aoMudarVisibilidade)
    }
    if (!pausado.value) agendar()
  }

  function parar(): void {
    ativo.value = false
    desagendar()
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', aoMudarVisibilidade)
    }
  }

  onScopeDispose(parar)

  return { ativo, pausado, ultimaAtualizacao, erro, falhasSeguidas, temJogoAoVivo, iniciar, parar, atualizar }
}
