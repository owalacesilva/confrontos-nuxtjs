import type { Equipe, FiltroRadar } from '~/types'
import { contemTexto, normalizar } from './texto'

export const FILTRO_VAZIO: FiltroRadar = {
  modalidade: '',
  busca: '',
  bairro: '',
  cidade: '',
  uf: '',
  estilo: '',
  categoria: '',
  sexo: '',
  raioKm: 0,
}

/**
 * Filtro do radar de oponentes. Todos os critérios combinam em AND; texto é
 * comparado sem acento e sem caixa; campo vazio não filtra.
 */
export function filtrarEquipes(equipes: Equipe[], filtro: Partial<FiltroRadar>): Equipe[] {
  const f = { ...FILTRO_VAZIO, ...filtro }

  return equipes.filter((equipe) => {
    if (f.modalidade && equipe.modalidade !== f.modalidade) return false
    if (f.estilo && equipe.estilo !== f.estilo) return false
    if (f.categoria && equipe.categoria !== f.categoria) return false
    if (f.sexo && equipe.sexo !== f.sexo) return false
    if (f.uf && normalizar(equipe.regiao.uf) !== normalizar(f.uf)) return false
    if (f.cidade && !contemTexto(equipe.regiao.cidade, f.cidade)) return false
    if (f.bairro && !contemTexto(equipe.regiao.bairro, f.bairro)) return false
    if (f.busca && !contemTexto(equipe.nome, f.busca)) return false
    return true
  })
}

export function filtroAtivo(filtro: Partial<FiltroRadar>): boolean {
  const f = { ...FILTRO_VAZIO, ...filtro }
  return Object.entries(f).some(([chave, valor]) =>
    chave === 'raioKm' ? Number(valor) > 0 : String(valor ?? '') !== '',
  )
}

/** Serializa o filtro para a query string, omitindo o que está vazio. */
export function filtroParaQuery(filtro: Partial<FiltroRadar>): Record<string, string> {
  const f = { ...FILTRO_VAZIO, ...filtro }
  const query: Record<string, string> = {}
  for (const [chave, valor] of Object.entries(f)) {
    if (chave === 'raioKm') {
      if (Number(valor) > 0) query.raioKm = String(valor)
      continue
    }
    if (String(valor ?? '') !== '') query[chave] = String(valor)
  }
  return query
}

/** Reconstrói o filtro a partir da query string, ignorando valores inválidos. */
export function queryParaFiltro(query: Record<string, unknown>): FiltroRadar {
  const texto = (chave: keyof FiltroRadar): string => {
    const valor = query[chave]
    return typeof valor === 'string' ? valor : Array.isArray(valor) ? String(valor[0] ?? '') : ''
  }
  const raio = Number(texto('raioKm'))

  return {
    ...FILTRO_VAZIO,
    modalidade: (['futebol', 'volei', 'basquete'].includes(texto('modalidade'))
      ? texto('modalidade')
      : '') as FiltroRadar['modalidade'],
    busca: texto('busca'),
    bairro: texto('bairro'),
    cidade: texto('cidade'),
    uf: texto('uf'),
    estilo: (['competitivo', 'recreativo', 'formacao', 'veteranos'].includes(texto('estilo'))
      ? texto('estilo')
      : '') as FiltroRadar['estilo'],
    categoria: (['sub-15', 'sub-17', 'sub-20', 'adulto', 'master'].includes(texto('categoria'))
      ? texto('categoria')
      : '') as FiltroRadar['categoria'],
    sexo: (['masculino', 'feminino', 'misto'].includes(texto('sexo'))
      ? texto('sexo')
      : '') as FiltroRadar['sexo'],
    raioKm: Number.isFinite(raio) && raio > 0 ? raio : 0,
  }
}
