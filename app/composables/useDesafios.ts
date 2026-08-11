import { esperar, proximoId } from '~/data/db'
import { classificarDesafios, contarPendencias, validarDesafio } from '~/utils/desafio'
import type { Confronto, Desafio, Equipe } from '~/types'

export interface EnvioDesafio {
  desafiante: Equipe
  desafiado: Equipe
  data: string
  localId: string | null
  mensagem: string
}

export function useDesafios() {
  const banco = useBanco()
  const { minhasEquipes, buscarEquipe } = useEquipes()

  const desafios = computed<Desafio[]>(() => banco.value.desafios)

  const caixas = computed(() =>
    classificarDesafios(
      desafios.value,
      minhasEquipes.value.map((e) => e.id),
    ),
  )

  const pendencias = computed(() =>
    contarPendencias(
      desafios.value,
      minhasEquipes.value.map((e) => e.id),
    ),
  )

  function desafiosDaEquipe(equipeId: string): Desafio[] {
    return desafios.value.filter(
      (d) => d.desafianteId === equipeId || d.desafiadoId === equipeId,
    )
  }

  async function enviarDesafio(envio: EnvioDesafio): Promise<{ ok: boolean; erros: string[] }> {
    const validacao = validarDesafio(envio, {
      confrontos: banco.value.confrontos,
      desafios: banco.value.desafios,
      agora: agora(),
    })
    if (!validacao.ok) return { ok: false, erros: validacao.erros }

    await esperar()
    banco.value.desafios.push({
      id: proximoId('ds', banco.value.desafios),
      desafianteId: envio.desafiante.id,
      desafiadoId: envio.desafiado.id,
      data: envio.data,
      localId: envio.localId,
      mensagem: envio.mensagem.trim(),
      status: 'pendente',
      motivo: null,
      criadoEm: agora(),
      confrontoId: null,
    })
    return { ok: true, erros: [] }
  }

  /** Aceitar cria o amistoso na agenda das duas equipes. */
  async function aceitarDesafio(id: string): Promise<Confronto | null> {
    const desafio = banco.value.desafios.find((d) => d.id === id)
    if (!desafio || desafio.status !== 'pendente') return null

    const desafiante = buscarEquipe(desafio.desafianteId)
    const desafiado = buscarEquipe(desafio.desafiadoId)
    if (!desafiante || !desafiado) return null

    await esperar()
    const confronto: Confronto = {
      id: proximoId('cf-ami', banco.value.confrontos),
      modalidade: desafiado.modalidade,
      tipo: 'amistoso',
      competicaoId: null,
      rodada: null,
      // Quem recebeu o desafio decide o mando; o local combinado prevalece.
      mandanteId: desafio.localId === desafiado.localId ? desafiado.id : desafiante.id,
      visitanteId: desafio.localId === desafiado.localId ? desafiante.id : desafiado.id,
      data: desafio.data,
      localId: desafio.localId,
      status: 'agendado',
      placar: null,
    }
    banco.value.confrontos.push(confronto)
    desafio.status = 'aceito'
    desafio.confrontoId = confronto.id
    return confronto
  }

  async function recusarDesafio(id: string, motivo = ''): Promise<void> {
    await esperar()
    const desafio = banco.value.desafios.find((d) => d.id === id)
    if (!desafio || desafio.status !== 'pendente') return
    desafio.status = 'recusado'
    desafio.motivo = motivo.trim() || null
  }

  async function cancelarDesafio(id: string): Promise<void> {
    await esperar()
    const desafio = banco.value.desafios.find((d) => d.id === id)
    if (!desafio || desafio.status !== 'pendente') return
    desafio.status = 'cancelado'
  }

  /**
   * Contraproposta: muda data/local e devolve a palavra ao outro lado —
   * quem propôs passa a ser quem responde.
   */
  async function contraproporDesafio(
    id: string,
    proposta: { data: string; localId: string | null; mensagem?: string },
  ): Promise<{ ok: boolean; erros: string[] }> {
    const desafio = banco.value.desafios.find((d) => d.id === id)
    if (!desafio || desafio.status !== 'pendente') {
      return { ok: false, erros: ['Este desafio não está mais pendente.'] }
    }

    const desafiante = buscarEquipe(desafio.desafianteId)
    const desafiado = buscarEquipe(desafio.desafiadoId)
    if (!desafiante || !desafiado) return { ok: false, erros: ['Equipe não encontrada.'] }

    const validacao = validarDesafio(
      {
        desafiante: desafiado,
        desafiado: desafiante,
        data: proposta.data,
        localId: proposta.localId,
        mensagem: proposta.mensagem ?? '',
      },
      {
        confrontos: banco.value.confrontos,
        // O próprio desafio não conta como duplicidade da contraproposta.
        desafios: banco.value.desafios.filter((d) => d.id !== id),
        agora: agora(),
      },
    )
    if (!validacao.ok) return { ok: false, erros: validacao.erros }

    await esperar()
    desafio.desafianteId = desafiado.id
    desafio.desafiadoId = desafiante.id
    desafio.data = proposta.data
    desafio.localId = proposta.localId
    desafio.mensagem = (proposta.mensagem ?? '').trim() || desafio.mensagem
    desafio.criadoEm = agora()
    return { ok: true, erros: [] }
  }

  return {
    desafios,
    caixas,
    pendencias,
    desafiosDaEquipe,
    enviarDesafio,
    aceitarDesafio,
    recusarDesafio,
    cancelarDesafio,
    contraproporDesafio,
  }
}
