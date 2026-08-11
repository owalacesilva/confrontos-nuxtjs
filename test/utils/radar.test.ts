import { FILTRO_VAZIO, filtrarEquipes, filtroAtivo, filtroParaQuery, queryParaFiltro } from '~/utils/radar'
import type { Equipe, Modalidade } from '~/types'

function equipe(id: string, nome: string, modalidade: Modalidade, extras: Partial<Equipe> = {}): Equipe {
  return {
    id,
    nome,
    brasaoUrl: null,
    cores: { primaria: '#000000', secundaria: '#ffffff' },
    fundacao: '2020-01-01',
    cartolaId: 'c-01',
    modalidade,
    sexo: 'masculino',
    categoria: 'adulto',
    estilo: 'competitivo',
    regiao: { bairro: 'Vila Mariana', cidade: 'São Paulo', uf: 'SP' },
    localId: null,
    ...extras,
  }
}

const equipes: Equipe[] = [
  equipe('1', 'Grêmio Vila Mariana', 'futebol'),
  equipe('2', 'Atlético Pinheiros', 'futebol', {
    regiao: { bairro: 'Pinheiros', cidade: 'São Paulo', uf: 'SP' },
    estilo: 'recreativo',
  }),
  equipe('3', 'Copacabana Vôlei', 'volei', {
    regiao: { bairro: 'Copacabana', cidade: 'Rio de Janeiro', uf: 'RJ' },
    sexo: 'feminino',
    categoria: 'sub-20',
  }),
  equipe('4', 'Tijuca Ballers', 'basquete', {
    regiao: { bairro: 'Tijuca', cidade: 'Rio de Janeiro', uf: 'RJ' },
  }),
]

describe('filtrarEquipes', () => {
  it('sem filtro devolve tudo', () => {
    expect(filtrarEquipes(equipes, {})).toHaveLength(4)
    expect(filtrarEquipes(equipes, FILTRO_VAZIO)).toHaveLength(4)
  })

  it('filtro de modalidade nunca vaza outro esporte', () => {
    const volei = filtrarEquipes(equipes, { modalidade: 'volei' })

    expect(volei).toHaveLength(1)
    expect(volei.every((e) => e.modalidade === 'volei')).toBe(true)
  })

  it('busca por nome ignora acento, caixa e aceita parcial', () => {
    expect(filtrarEquipes(equipes, { busca: 'gremio' }).map((e) => e.id)).toEqual(['1'])
    expect(filtrarEquipes(equipes, { busca: 'GRÊMIO' }).map((e) => e.id)).toEqual(['1'])
    expect(filtrarEquipes(equipes, { busca: 'volei' }).map((e) => e.id)).toEqual(['3'])
    expect(filtrarEquipes(equipes, { busca: 'ball' }).map((e) => e.id)).toEqual(['4'])
  })

  it('busca vazia ou só espaços não filtra', () => {
    expect(filtrarEquipes(equipes, { busca: '   ' })).toHaveLength(4)
  })

  it('combina critérios em AND', () => {
    expect(filtrarEquipes(equipes, { uf: 'RJ', modalidade: 'basquete' }).map((e) => e.id)).toEqual(['4'])
    expect(filtrarEquipes(equipes, { uf: 'RJ', modalidade: 'futebol' })).toHaveLength(0)
  })

  it('filtra por cidade, bairro, estilo, categoria e sexo', () => {
    expect(filtrarEquipes(equipes, { cidade: 'rio' })).toHaveLength(2)
    expect(filtrarEquipes(equipes, { bairro: 'pinheiros' }).map((e) => e.id)).toEqual(['2'])
    expect(filtrarEquipes(equipes, { estilo: 'recreativo' }).map((e) => e.id)).toEqual(['2'])
    expect(filtrarEquipes(equipes, { categoria: 'sub-20' }).map((e) => e.id)).toEqual(['3'])
    expect(filtrarEquipes(equipes, { sexo: 'feminino' }).map((e) => e.id)).toEqual(['3'])
  })
})

describe('filtroAtivo', () => {
  it('reconhece filtro limpo e filtro preenchido', () => {
    expect(filtroAtivo(FILTRO_VAZIO)).toBe(false)
    expect(filtroAtivo({ ...FILTRO_VAZIO, busca: 'x' })).toBe(true)
    expect(filtroAtivo({ ...FILTRO_VAZIO, raioKm: 15 })).toBe(true)
    expect(filtroAtivo({ ...FILTRO_VAZIO, raioKm: 0 })).toBe(false)
  })
})

describe('serialização na query string', () => {
  it('omite campos vazios', () => {
    expect(filtroParaQuery(FILTRO_VAZIO)).toEqual({})
    expect(filtroParaQuery({ ...FILTRO_VAZIO, modalidade: 'volei', raioKm: 5 })).toEqual({
      modalidade: 'volei',
      raioKm: '5',
    })
  })

  it('faz ida e volta preservando o filtro', () => {
    const filtro = {
      ...FILTRO_VAZIO,
      modalidade: 'basquete' as const,
      busca: 'ballers',
      cidade: 'Rio de Janeiro',
      uf: 'RJ',
      estilo: 'competitivo' as const,
      raioKm: 15,
    }

    expect(queryParaFiltro(filtroParaQuery(filtro))).toEqual(filtro)
  })

  it('descarta valores inválidos vindos da URL', () => {
    const filtro = queryParaFiltro({
      modalidade: 'xadrez',
      estilo: 'nada',
      categoria: 'sub-99',
      sexo: 'outro',
      raioKm: 'muito',
    })

    expect(filtro.modalidade).toBe('')
    expect(filtro.estilo).toBe('')
    expect(filtro.categoria).toBe('')
    expect(filtro.sexo).toBe('')
    expect(filtro.raioKm).toBe(0)
  })

  it('aceita array na query (repetição de parâmetro)', () => {
    expect(queryParaFiltro({ busca: ['gremio', 'outro'] }).busca).toBe('gremio')
  })
})
