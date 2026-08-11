import { esperar, proximoId } from '~/data/db'
import type { Equipe, EquipeInput, Local } from '~/types'

export function useEquipes() {
  const banco = useBanco()
  const { cartola } = useAuth()

  const equipes = computed<Equipe[]>(() => banco.value.equipes)

  const minhasEquipes = computed<Equipe[]>(() =>
    cartola.value ? equipes.value.filter((e) => e.cartolaId === cartola.value!.id) : [],
  )

  function buscarEquipe(id: string | undefined | null): Equipe | null {
    if (!id) return null
    return equipes.value.find((e) => e.id === id) ?? null
  }

  function equipesDoCartola(cartolaId: string): Equipe[] {
    return equipes.value.filter((e) => e.cartolaId === cartolaId)
  }

  function nomeDoCartola(cartolaId: string): string {
    return banco.value.cartolas.find((c) => c.id === cartolaId)?.nome ?? 'Cartola'
  }

  function localDe(localId: string | null | undefined): Local | null {
    if (!localId) return null
    return banco.value.locais.find((l) => l.id === localId) ?? null
  }

  function ehMinha(equipe: Equipe | null): boolean {
    return !!equipe && !!cartola.value && equipe.cartolaId === cartola.value.id
  }

  async function criarEquipe(input: EquipeInput): Promise<Equipe> {
    if (!cartola.value) throw new Error('É preciso estar autenticado para criar uma equipe.')
    await esperar()

    const equipe: Equipe = {
      ...input,
      id: proximoId('e-nova', banco.value.equipes),
      cartolaId: cartola.value.id,
    }
    banco.value.equipes.push(equipe)
    return equipe
  }

  async function atualizarEquipe(id: string, input: EquipeInput): Promise<Equipe | null> {
    await esperar()
    const indice = banco.value.equipes.findIndex((e) => e.id === id)
    if (indice === -1) return null

    const atual = banco.value.equipes[indice]!
    const atualizada: Equipe = { ...atual, ...input, id: atual.id, cartolaId: atual.cartolaId }
    banco.value.equipes.splice(indice, 1, atualizada)
    return atualizada
  }

  /** Locais cadastrados na plataforma, para escolher o mando de jogo. */
  const locais = computed<Local[]>(() => banco.value.locais)

  return {
    equipes,
    minhasEquipes,
    locais,
    buscarEquipe,
    equipesDoCartola,
    nomeDoCartola,
    localDe,
    ehMinha,
    criarEquipe,
    atualizarEquipe,
  }
}
