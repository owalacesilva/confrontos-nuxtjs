/**
 * As fixtures são o "banco" da aplicação: se elas forem inconsistentes, as
 * telas mentem. Este teste trava a integridade referencial e as regras de
 * placar de cada modalidade.
 */
import {
  ATLETAS,
  ATLETAS_LIVRES,
  AVALIACOES,
  CARTOLAS,
  COMPETICOES,
  CONFRONTOS,
  DESAFIOS,
  EQUIPES,
  LOCAIS,
  placarSimulado,
} from '~/data/fixtures'
import { regrasDe } from '~/data/regras'
import { bancoInicial } from '~/data/db'

function idsUnicos(itens: { id: string }[]): boolean {
  return new Set(itens.map((i) => i.id)).size === itens.length
}

describe('integridade das coleções', () => {
  it('não repete id em nenhuma coleção', () => {
    expect(idsUnicos(CARTOLAS)).toBe(true)
    expect(idsUnicos(EQUIPES)).toBe(true)
    expect(idsUnicos(LOCAIS)).toBe(true)
    expect(idsUnicos(CONFRONTOS)).toBe(true)
    expect(idsUnicos(DESAFIOS)).toBe(true)
    expect(idsUnicos(AVALIACOES)).toBe(true)
    expect(idsUnicos([...ATLETAS, ...ATLETAS_LIVRES])).toBe(true)
  })

  it('cobre as três modalidades e ao menos três cidades', () => {
    expect(new Set(EQUIPES.map((e) => e.modalidade))).toEqual(
      new Set(['futebol', 'volei', 'basquete']),
    )
    expect(new Set(EQUIPES.map((e) => e.regiao.cidade)).size).toBeGreaterThanOrEqual(3)
    expect(EQUIPES.length).toBeGreaterThanOrEqual(12)
  })

  it('tem um cartola multiequipes com times em modalidades diferentes', () => {
    const doWalace = EQUIPES.filter((e) => e.cartolaId === 'c-01')

    expect(doWalace.length).toBeGreaterThanOrEqual(3)
    expect(new Set(doWalace.map((e) => e.modalidade)).size).toBe(3)
  })

  it('tem um cartola sem nenhuma equipe, para o estado vazio do painel', () => {
    const semEquipes = CARTOLAS.filter((c) => !EQUIPES.some((e) => e.cartolaId === c.id))

    expect(semEquipes.length).toBeGreaterThanOrEqual(1)
  })

  it('tem equipe sem coordenadas, para o caminho sem geolocalização', () => {
    expect(EQUIPES.some((e) => e.regiao.lat === undefined)).toBe(true)
  })

  it('equipes apontam para cartola e local existentes', () => {
    const cartolas = new Set(CARTOLAS.map((c) => c.id))
    const locais = new Set(LOCAIS.map((l) => l.id))

    for (const equipe of EQUIPES) {
      expect(cartolas.has(equipe.cartolaId)).toBe(true)
      if (equipe.localId !== null) expect(locais.has(equipe.localId)).toBe(true)
    }
  })
})

describe('elencos', () => {
  const porId = new Map(EQUIPES.map((e) => [e.id, e]))

  it('todo atleta pertence a uma equipe existente ou está livre', () => {
    for (const atleta of [...ATLETAS, ...ATLETAS_LIVRES]) {
      if (atleta.equipeId !== null) expect(porId.has(atleta.equipeId)).toBe(true)
    }
  })

  it('respeita as posições e o limite de elenco da modalidade', () => {
    for (const equipe of EQUIPES) {
      const elenco = ATLETAS.filter((a) => a.equipeId === equipe.id)
      const regras = regrasDe(equipe.modalidade)

      expect(elenco.length).toBeGreaterThanOrEqual(regras.elenco.min)
      expect(elenco.length).toBeLessThanOrEqual(regras.elenco.max)
      for (const atleta of elenco) {
        expect(regras.posicoes).toContain(atleta.posicao)
      }
    }
  })

  it('não repete número dentro do mesmo elenco', () => {
    for (const equipe of EQUIPES) {
      const numeros = ATLETAS.filter((a) => a.equipeId === equipe.id).map((a) => a.numero)

      expect(new Set(numeros).size).toBe(numeros.length)
    }
  })

  it('mantém agentes livres para cada modalidade', () => {
    for (const modalidade of ['futebol', 'volei', 'basquete'] as const) {
      const posicoes = new Set(regrasDe(modalidade).posicoes)
      expect(ATLETAS_LIVRES.some((a) => posicoes.has(a.posicao))).toBe(true)
    }
  })
})

describe('confrontos', () => {
  const porId = new Map(EQUIPES.map((e) => [e.id, e]))

  it('nunca coloca uma equipe contra si mesma e sempre entre equipes existentes', () => {
    for (const confronto of CONFRONTOS) {
      expect(confronto.mandanteId).not.toBe(confronto.visitanteId)
      expect(porId.has(confronto.mandanteId)).toBe(true)
      expect(porId.has(confronto.visitanteId)).toBe(true)
    }
  })

  it('só cruza equipes da mesma modalidade do confronto', () => {
    for (const confronto of CONFRONTOS) {
      expect(porId.get(confronto.mandanteId)!.modalidade).toBe(confronto.modalidade)
      expect(porId.get(confronto.visitanteId)!.modalidade).toBe(confronto.modalidade)
    }
  })

  it('agendado não tem placar; encerrado sempre tem', () => {
    for (const confronto of CONFRONTOS) {
      if (confronto.status === 'agendado') expect(confronto.placar).toBeNull()
      if (confronto.status === 'encerrado') expect(confronto.placar).not.toBeNull()
    }
  })

  it('vôlei e basquete não têm placar empatado; vôlei sempre fecha em 3 sets', () => {
    for (const confronto of CONFRONTOS) {
      if (confronto.status !== 'encerrado' || !confronto.placar) continue
      const { mandante, visitante } = confronto.placar

      if (confronto.modalidade === 'volei') {
        expect(mandante).not.toBe(visitante)
        expect(Math.max(mandante, visitante)).toBe(3)
        expect(Math.min(mandante, visitante)).toBeLessThanOrEqual(2)
      }
      if (confronto.modalidade === 'basquete') {
        expect(mandante).not.toBe(visitante)
      }
    }
  })

  it('todo confronto oficial referencia uma competição existente', () => {
    const competicoes = new Set(COMPETICOES.map((c) => c.id))

    for (const confronto of CONFRONTOS) {
      if (confronto.tipo === 'oficial') {
        expect(competicoes.has(confronto.competicaoId!)).toBe(true)
        expect(confronto.rodada).toBeGreaterThanOrEqual(1)
      } else {
        expect(confronto.competicaoId).toBeNull()
        expect(confronto.rodada).toBeNull()
      }
    }
  })

  it('tem jogo ao vivo para a tela de rodada exercitar tempo real', () => {
    expect(CONFRONTOS.some((c) => c.status === 'ao_vivo')).toBe(true)
  })
})

describe('competições', () => {
  it('monta turno e returno completo, com uma partida por equipe em cada rodada', () => {
    for (const competicao of COMPETICOES) {
      const n = competicao.equipeIds.length
      expect(competicao.totalRodadas).toBe(2 * (n - 1))
      expect(competicao.rodadaAtual).toBeLessThanOrEqual(competicao.totalRodadas)

      for (let rodada = 1; rodada <= competicao.totalRodadas; rodada++) {
        const jogos = CONFRONTOS.filter(
          (c) => c.competicaoId === competicao.id && c.rodada === rodada,
        )
        expect(jogos).toHaveLength(n / 2)

        const envolvidas = jogos.flatMap((j) => [j.mandanteId, j.visitanteId])
        expect(new Set(envolvidas).size).toBe(n)
      }
    }
  })

  it('faz cada par se enfrentar duas vezes, com mando invertido', () => {
    for (const competicao of COMPETICOES) {
      const jogos = CONFRONTOS.filter((c) => c.competicaoId === competicao.id)
      const contagem: Map<string, string[]> = new Map()

      for (const jogo of jogos) {
        const chave = [jogo.mandanteId, jogo.visitanteId].sort().join('|')
        contagem.set(chave, [...(contagem.get(chave) ?? []), jogo.mandanteId])
      }

      for (const [, mandantes] of contagem) {
        expect(mandantes).toHaveLength(2)
        expect(new Set(mandantes).size).toBe(2)
      }
    }
  })

  it('encerra as rodadas anteriores à atual', () => {
    for (const competicao of COMPETICOES) {
      const anteriores = CONFRONTOS.filter(
        (c) => c.competicaoId === competicao.id && (c.rodada ?? 0) < competicao.rodadaAtual,
      )

      expect(anteriores.every((c) => c.status === 'encerrado')).toBe(true)
    }
  })
})

describe('desafios e avaliações', () => {
  const porId = new Map(EQUIPES.map((e) => [e.id, e]))
  const confrontoPorId = new Map(CONFRONTOS.map((c) => [c.id, c]))

  it('desafios referenciam equipes existentes da mesma modalidade', () => {
    for (const desafio of DESAFIOS) {
      const desafiante = porId.get(desafio.desafianteId)
      const desafiado = porId.get(desafio.desafiadoId)

      expect(desafiante).toBeDefined()
      expect(desafiado).toBeDefined()
      expect(desafiante!.modalidade).toBe(desafiado!.modalidade)
    }
  })

  it('desafio aceito aponta para um amistoso existente', () => {
    for (const desafio of DESAFIOS.filter((d) => d.status === 'aceito')) {
      const confronto = confrontoPorId.get(desafio.confrontoId!)

      expect(confronto).toBeDefined()
      expect(confronto!.tipo).toBe('amistoso')
    }
  })

  it('tem desafio pendente recebido, para o badge de pendências', () => {
    const recebidosDoWalace = DESAFIOS.filter(
      (d) => d.status === 'pendente' && porId.get(d.desafiadoId)?.cartolaId === 'c-01',
    )

    expect(recebidosDoWalace.length).toBeGreaterThan(0)
  })

  it('avaliação sempre nasce de um confronto encerrado entre as duas equipes', () => {
    expect(AVALIACOES.length).toBeGreaterThan(0)

    for (const avaliacao of AVALIACOES) {
      const confronto = confrontoPorId.get(avaliacao.confrontoId)

      expect(confronto).toBeDefined()
      expect(confronto!.status).toBe('encerrado')
      expect([confronto!.mandanteId, confronto!.visitanteId]).toContain(avaliacao.equipeId)
      expect([confronto!.mandanteId, confronto!.visitanteId]).toContain(avaliacao.autorEquipeId)
      expect(avaliacao.nota).toBeGreaterThanOrEqual(1)
      expect(avaliacao.nota).toBeLessThanOrEqual(5)
    }
  })

  it('ninguém avalia a própria equipe', () => {
    for (const avaliacao of AVALIACOES) {
      expect(porId.get(avaliacao.equipeId)!.cartolaId).not.toBe(avaliacao.autorCartolaId)
      expect(porId.get(avaliacao.autorEquipeId)!.cartolaId).toBe(avaliacao.autorCartolaId)
    }
  })
})

describe('determinismo', () => {
  it('placarSimulado devolve sempre o mesmo resultado para a mesma semente', () => {
    expect(placarSimulado('futebol', 'cf-x')).toEqual(placarSimulado('futebol', 'cf-x'))
    expect(placarSimulado('volei', 'cf-x')).toEqual(placarSimulado('volei', 'cf-x'))
  })

  it('bancoInicial devolve cópias independentes das fixtures', () => {
    const a = bancoInicial()
    const b = bancoInicial()

    a.equipes[0]!.nome = 'Alterado'

    expect(b.equipes[0]!.nome).not.toBe('Alterado')
    expect(EQUIPES[0]!.nome).not.toBe('Alterado')
  })
})
