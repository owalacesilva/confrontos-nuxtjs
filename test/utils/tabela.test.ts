import {
  estatisticasDaEquipe,
  montarClassificacao,
  placarDaEquipe,
  posicaoNoRanking,
  resultadoDe,
} from '~/utils/tabela'
import type { Confronto, Equipe, Modalidade } from '~/types'

function equipe(id: string, modalidade: Modalidade = 'futebol', nome = id): Equipe {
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
    regiao: { bairro: 'Centro', cidade: 'São Paulo', uf: 'SP' },
    localId: null,
  }
}

function confronto(
  id: string,
  mandanteId: string,
  visitanteId: string,
  placar: [number, number] | null,
  extras: Partial<Confronto> = {},
): Confronto {
  return {
    id,
    modalidade: 'futebol',
    tipo: 'oficial',
    competicaoId: 'cp-01',
    rodada: 1,
    mandanteId,
    visitanteId,
    data: '2026-07-01T15:00:00-03:00',
    localId: null,
    status: placar ? 'encerrado' : 'agendado',
    placar: placar ? { mandante: placar[0], visitante: placar[1] } : null,
    ...extras,
  }
}

describe('placarDaEquipe e resultadoDe', () => {
  const jogo = confronto('cf-1', 'a', 'b', [2, 1])

  it('inverte marcados e sofridos conforme o mando', () => {
    expect(placarDaEquipe(jogo, 'a')).toEqual({ marcados: 2, sofridos: 1, emCasa: true })
    expect(placarDaEquipe(jogo, 'b')).toEqual({ marcados: 1, sofridos: 2, emCasa: false })
  })

  it('devolve null para equipe que não participou', () => {
    expect(placarDaEquipe(jogo, 'c')).toBeNull()
    expect(resultadoDe(jogo, 'c')).toBeNull()
  })

  it('classifica vitória, derrota e empate', () => {
    expect(resultadoDe(jogo, 'a')).toBe('V')
    expect(resultadoDe(jogo, 'b')).toBe('D')
    expect(resultadoDe(confronto('cf-2', 'a', 'b', [1, 1]), 'a')).toBe('E')
  })
})

describe('estatisticasDaEquipe', () => {
  it('zera tudo para equipe sem jogos encerrados, sem dividir por zero', () => {
    const stats = estatisticasDaEquipe(equipe('a'), [confronto('cf-1', 'a', 'b', null)])

    expect(stats.jogos).toBe(0)
    expect(stats.aproveitamento).toBe(0)
    expect(stats.serie).toEqual([])
    expect(stats.maioresVitorias).toEqual([])
    expect(stats.pioresDerrotas).toEqual([])
  })

  it('conta um único jogo com aproveitamento de 100%', () => {
    const stats = estatisticasDaEquipe(equipe('a'), [confronto('cf-1', 'a', 'b', [3, 0])])

    expect(stats.jogos).toBe(1)
    expect(stats.vitorias).toBe(1)
    expect(stats.saldo).toBe(3)
    expect(stats.aproveitamento).toBe(100)
    expect(stats.serie).toEqual(['V'])
  })

  it('ordena maiores vitórias pelo saldo e piores derrotas pelo pior saldo', () => {
    const stats = estatisticasDaEquipe(equipe('a'), [
      confronto('cf-1', 'a', 'b', [2, 1], { data: '2026-06-01T15:00:00-03:00' }),
      confronto('cf-2', 'a', 'c', [5, 0], { data: '2026-06-08T15:00:00-03:00' }),
      confronto('cf-3', 'd', 'a', [4, 0], { data: '2026-06-15T15:00:00-03:00' }),
      confronto('cf-4', 'e', 'a', [1, 0], { data: '2026-06-22T15:00:00-03:00' }),
    ])

    expect(stats.maioresVitorias.map((v) => v.confrontoId)).toEqual(['cf-2', 'cf-1'])
    expect(stats.pioresDerrotas.map((d) => d.confrontoId)).toEqual(['cf-3', 'cf-4'])
    expect(stats.maioresVitorias[0]!.adversarioId).toBe('c')
  })

  it('limita a série aos cinco jogos mais recentes, do mais novo para o mais antigo', () => {
    const jogos = Array.from({ length: 7 }, (_, i) =>
      confronto(`cf-${i}`, 'a', 'b', [i % 2 === 0 ? 1 : 0, i % 2 === 0 ? 0 : 1], {
        data: `2026-06-0${i + 1}T15:00:00-03:00`,
      }),
    )
    const stats = estatisticasDaEquipe(equipe('a'), jogos)

    expect(stats.serie).toHaveLength(5)
    // cf-6 é o mais recente e tem índice par → vitória.
    expect(stats.serie[0]).toBe('V')
  })

  it('aplica a pontuação do basquete (2 pela vitória, 1 pela derrota)', () => {
    const stats = estatisticasDaEquipe(equipe('a', 'basquete'), [
      { ...confronto('cf-1', 'a', 'b', [90, 80]), modalidade: 'basquete' },
      { ...confronto('cf-2', 'a', 'b', [70, 88]), modalidade: 'basquete' },
    ])

    // 2 + 1 = 3 pontos de 4 possíveis.
    expect(stats.aproveitamento).toBe(75)
  })
})

describe('montarClassificacao', () => {
  it('ordena por pontos e conta empate no futebol', () => {
    const equipes = [equipe('a'), equipe('b'), equipe('c')]
    const jogos = [
      confronto('cf-1', 'a', 'b', [1, 0]),
      confronto('cf-2', 'b', 'c', [2, 2]),
      confronto('cf-3', 'c', 'a', [0, 0]),
    ]

    const tabela = montarClassificacao(equipes, jogos)

    // a: V + E = 4 pts · c: dois empates = 2 pts · b: E + D = 1 pt
    expect(tabela.map((l) => l.equipeId)).toEqual(['a', 'c', 'b'])
    expect(tabela[0]).toMatchObject({ posicao: 1, pontos: 4, vitorias: 1, empates: 1 })
    expect(tabela[1]).toMatchObject({ posicao: 2, pontos: 2, empates: 2 })
    expect(tabela[2]).toMatchObject({ posicao: 3, pontos: 1, empates: 1, derrotas: 1 })
  })

  it('desempata por vitórias, depois saldo, depois marcados e por fim pelo nome', () => {
    const equipes = [equipe('z', 'futebol', 'Zebra'), equipe('a', 'futebol', 'Abelha')]
    // Mesma pontuação, mesmas vitórias, mesmo saldo e mesmos gols: sobra o nome.
    const jogos = [
      confronto('cf-1', 'z', 'x', [2, 1]),
      confronto('cf-2', 'a', 'y', [2, 1]),
    ]

    const tabela = montarClassificacao(equipes, jogos)

    expect(tabela.map((l) => l.equipeId)).toEqual(['a', 'z'])
  })

  it('devolve lista vazia sem equipes', () => {
    expect(montarClassificacao([], [])).toEqual([])
  })

  it('não conta empate para vôlei, que não admite empate', () => {
    const equipes = [equipe('a', 'volei'), equipe('b', 'volei')]
    const jogos = [
      { ...confronto('cf-1', 'a', 'b', [3, 1]), modalidade: 'volei' as Modalidade },
      { ...confronto('cf-2', 'b', 'a', [3, 2]), modalidade: 'volei' as Modalidade },
    ]

    const tabela = montarClassificacao(equipes, jogos)

    expect(tabela.every((l) => l.empates === 0)).toBe(true)
    expect(tabela.map((l) => l.pontos)).toEqual([3, 3])
  })
})

describe('posicaoNoRanking', () => {
  const futebolA = equipe('fa', 'futebol', 'Futebol A')
  const futebolB = equipe('fb', 'futebol', 'Futebol B')
  const voleiA = equipe('va', 'volei', 'Vôlei A')

  const jogos: Confronto[] = [
    confronto('cf-1', 'fa', 'fb', [3, 0]),
    { ...confronto('cf-2', 'va', 'fb', [3, 0]), modalidade: 'volei' },
  ]

  it('ranqueia só dentro da modalidade', () => {
    const ranking = posicaoNoRanking(futebolA, [futebolA, futebolB, voleiA], jogos)

    expect(ranking.total).toBe(2)
    expect(ranking.posicao).toBe(1)
  })

  it('deixa fora do ranking quem não tem jogo encerrado', () => {
    const semJogos = equipe('fc', 'futebol', 'Futebol C')
    const ranking = posicaoNoRanking(semJogos, [futebolA, futebolB, semJogos], jogos)

    expect(ranking.posicao).toBeNull()
    expect(ranking.total).toBe(2)
  })
})
