import { podeAvaliar, resumirAvaliacoes } from '~/utils/avaliacao'
import type { Avaliacao, Confronto, Equipe, Modalidade } from '~/types'

function equipe(id: string, cartolaId: string, modalidade: Modalidade = 'futebol'): Equipe {
  return {
    id,
    nome: id,
    brasaoUrl: null,
    cores: { primaria: '#000000', secundaria: '#ffffff' },
    fundacao: '2020-01-01',
    cartolaId,
    modalidade,
    sexo: 'masculino',
    categoria: 'adulto',
    estilo: 'competitivo',
    regiao: { bairro: 'Centro', cidade: 'São Paulo', uf: 'SP' },
    localId: null,
  }
}

function confronto(id: string, mandanteId: string, visitanteId: string, encerrado = true): Confronto {
  return {
    id,
    modalidade: 'futebol',
    tipo: 'amistoso',
    competicaoId: null,
    rodada: null,
    mandanteId,
    visitanteId,
    data: '2026-07-01T15:00:00-03:00',
    localId: null,
    status: encerrado ? 'encerrado' : 'agendado',
    placar: encerrado ? { mandante: 1, visitante: 0 } : null,
  }
}

function avaliacao(id: string, equipeId: string, autorCartolaId: string, confrontoId: string, nota = 5): Avaliacao {
  return {
    id,
    equipeId,
    autorCartolaId,
    autorEquipeId: 'minha',
    confrontoId,
    nota,
    comentario: '',
    criadoEm: '2026-07-02T10:00:00-03:00',
    denunciada: false,
  }
}

const avaliada = equipe('avaliada', 'c-dono')
const minha = equipe('minha', 'c-autor')

describe('resumirAvaliacoes', () => {
  it('sem avaliações devolve média nula, não zero', () => {
    const resumo = resumirAvaliacoes([])

    expect(resumo.total).toBe(0)
    expect(resumo.media).toBeNull()
    expect(resumo.distribuicao).toEqual({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 })
  })

  it('calcula média com uma casa e distribui por nota', () => {
    const resumo = resumirAvaliacoes([
      avaliacao('a1', 'avaliada', 'c1', 'cf-1', 5),
      avaliacao('a2', 'avaliada', 'c2', 'cf-2', 4),
      avaliacao('a3', 'avaliada', 'c3', 'cf-3', 3),
    ])

    expect(resumo.total).toBe(3)
    expect(resumo.media).toBe(4)
    expect(resumo.distribuicao[5]).toBe(1)
    expect(resumo.distribuicao[3]).toBe(1)
  })

  it('arredonda a média para uma casa decimal', () => {
    const resumo = resumirAvaliacoes([
      avaliacao('a1', 'avaliada', 'c1', 'cf-1', 5),
      avaliacao('a2', 'avaliada', 'c2', 'cf-2', 4),
      avaliacao('a3', 'avaliada', 'c3', 'cf-3', 4),
    ])

    expect(resumo.media).toBe(4.3)
  })
})

describe('podeAvaliar', () => {
  const base = {
    equipe: avaliada,
    autorCartolaId: 'c-autor',
    equipesDoAutor: [minha],
    confrontos: [confronto('cf-1', 'minha', 'avaliada')],
    avaliacoes: [] as Avaliacao[],
  }

  it('permite quem já enfrentou a equipe e ainda não avaliou aquele confronto', () => {
    const resultado = podeAvaliar(base)

    expect(resultado.permitido).toBe(true)
    expect(resultado.confrontoId).toBe('cf-1')
    expect(resultado.autorEquipeId).toBe('minha')
  })

  it('bloqueia quem nunca enfrentou a equipe', () => {
    const resultado = podeAvaliar({ ...base, confrontos: [] })

    expect(resultado.permitido).toBe(false)
    expect(resultado.motivo).toContain('depois de enfrentá-la')
  })

  it('não considera confronto ainda não encerrado', () => {
    const resultado = podeAvaliar({ ...base, confrontos: [confronto('cf-1', 'minha', 'avaliada', false)] })

    expect(resultado.permitido).toBe(false)
  })

  it('bloqueia segunda avaliação do mesmo confronto', () => {
    const resultado = podeAvaliar({
      ...base,
      avaliacoes: [avaliacao('av-1', 'avaliada', 'c-autor', 'cf-1')],
    })

    expect(resultado.permitido).toBe(false)
    expect(resultado.motivo).toContain('já avaliou')
  })

  it('libera novamente quando há um segundo confronto ainda não avaliado', () => {
    const resultado = podeAvaliar({
      ...base,
      confrontos: [confronto('cf-1', 'minha', 'avaliada'), confronto('cf-2', 'avaliada', 'minha')],
      avaliacoes: [avaliacao('av-1', 'avaliada', 'c-autor', 'cf-1')],
    })

    expect(resultado.permitido).toBe(true)
    expect(resultado.confrontoId).toBe('cf-2')
  })

  it('impede o cartola de avaliar a própria equipe', () => {
    const resultado = podeAvaliar({ ...base, equipe: equipe('minha-outra', 'c-autor') })

    expect(resultado.permitido).toBe(false)
    expect(resultado.motivo).toContain('própria equipe')
  })

  it('exige sessão', () => {
    const resultado = podeAvaliar({ ...base, autorCartolaId: null })

    expect(resultado.permitido).toBe(false)
    expect(resultado.motivo).toContain('Entre na sua conta')
  })

  it('exige equipe na mesma modalidade', () => {
    const resultado = podeAvaliar({ ...base, equipesDoAutor: [equipe('minha-volei', 'c-autor', 'volei')] })

    expect(resultado.permitido).toBe(false)
    expect(resultado.motivo).toContain('modalidade')
  })
})
