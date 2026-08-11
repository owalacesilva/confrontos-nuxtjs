import type { Coordenada, Equipe, EquipeComDistancia, Regiao } from '~/types'

const RAIO_TERRA_KM = 6371

function grausParaRadianos(graus: number): number {
  return (graus * Math.PI) / 180
}

/**
 * Distância em km entre duas coordenadas (fórmula de Haversine).
 * Arredondada em uma casa — precisão de rua não muda decisão de matchmaking.
 */
export function distanciaKm(origem: Coordenada, destino: Coordenada): number {
  const dLat = grausParaRadianos(destino.lat - origem.lat)
  const dLng = grausParaRadianos(destino.lng - origem.lng)
  const lat1 = grausParaRadianos(origem.lat)
  const lat2 = grausParaRadianos(destino.lat)

  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return Math.round(RAIO_TERRA_KM * c * 10) / 10
}

export function coordenadaDe(regiao: Regiao | undefined | null): Coordenada | null {
  if (!regiao || typeof regiao.lat !== 'number' || typeof regiao.lng !== 'number') return null
  return { lat: regiao.lat, lng: regiao.lng }
}

/**
 * Anota cada equipe com a distância até a origem e ordena da mais próxima para
 * a mais distante. Equipes sem coordenada cadastrada não são descartadas: vão
 * para o fim da lista com `distanciaKm: null`.
 */
export function ordenarPorProximidade(
  equipes: Equipe[],
  origem: Coordenada | null,
): EquipeComDistancia[] {
  const anotadas: EquipeComDistancia[] = equipes.map((equipe) => {
    const destino = coordenadaDe(equipe.regiao)
    return {
      equipe,
      distanciaKm: origem && destino ? distanciaKm(origem, destino) : null,
    }
  })

  if (!origem) return anotadas

  return anotadas.sort((a, b) => {
    if (a.distanciaKm === null && b.distanciaKm === null) {
      return a.equipe.nome.localeCompare(b.equipe.nome, 'pt-BR')
    }
    if (a.distanciaKm === null) return 1
    if (b.distanciaKm === null) return -1
    if (a.distanciaKm !== b.distanciaKm) return a.distanciaKm - b.distanciaKm
    return a.equipe.nome.localeCompare(b.equipe.nome, 'pt-BR')
  })
}

/**
 * Aplica o raio de busca. Equipes sem coordenada são mantidas — cortá-las
 * esconderia oponentes válidos por falta de cadastro, não por distância.
 */
export function dentroDoRaio(itens: EquipeComDistancia[], raioKm: number): EquipeComDistancia[] {
  if (!raioKm) return itens
  return itens.filter((item) => item.distanciaKm === null || item.distanciaKm <= raioKm)
}

export function formatarDistancia(distanciaKm: number | null): string {
  if (distanciaKm === null) return 'distância não informada'
  if (distanciaKm < 1) return `${Math.round(distanciaKm * 1000)} m`
  return `${distanciaKm.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} km`
}
