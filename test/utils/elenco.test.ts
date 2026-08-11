import { agruparPorPosicao, elencoIncompleto, idadeEm, validarVinculo } from '~/utils/elenco'
import { regrasDe } from '~/data/regras'
import type { Atleta, Equipe, Modalidade } from '~/types'

function equipe(modalidade: Modalidade): Equipe {
  return {
    id: 'e-01',
    nome: 'Equipe',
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

function atleta(numero: number, posicao: string, nome = `Atleta ${numero}`): Atleta {
  return { id: `a-${numero}`, equipeId: 'e-01', nome, posicao, numero, nascimento: '2000-05-10' }
}

describe('posições por modalidade', () => {
  it('cada esporte tem seu próprio conjunto de posições', () => {
    expect(regrasDe('futebol').posicoes).toContain('Goleiro')
    expect(regrasDe('volei').posicoes).toContain('Líbero')
    expect(regrasDe('basquete').posicoes).toContain('Pivô')
    expect(regrasDe('volei').posicoes).not.toContain('Goleiro')
  })
})

describe('validarVinculo', () => {
  it('aceita atleta válido em elenco com espaço', () => {
    const resultado = validarVinculo(equipe('futebol'), [], {
      nome: 'Novo Atleta',
      posicao: 'Goleiro',
      numero: 1,
    })

    expect(resultado).toEqual({ ok: true, erros: [] })
  })

  it('recusa número já usado no elenco', () => {
    const resultado = validarVinculo(equipe('futebol'), [atleta(10, 'Meia')], {
      nome: 'Outro',
      posicao: 'Meia',
      numero: 10,
    })

    expect(resultado.ok).toBe(false)
    expect(resultado.erros).toContain('O número 10 já está em uso neste elenco.')
  })

  it('recusa número fora da faixa 1–99', () => {
    expect(validarVinculo(equipe('futebol'), [], { nome: 'X', posicao: 'Meia', numero: 0 }).ok).toBe(false)
    expect(validarVinculo(equipe('futebol'), [], { nome: 'X', posicao: 'Meia', numero: 100 }).ok).toBe(false)
  })

  it('recusa posição de outra modalidade', () => {
    const resultado = validarVinculo(equipe('volei'), [], {
      nome: 'X',
      posicao: 'Goleiro',
      numero: 5,
    })

    expect(resultado.erros.some((e) => e.includes('Posição inválida'))).toBe(true)
  })

  it('recusa nome vazio', () => {
    expect(validarVinculo(equipe('futebol'), [], { nome: '   ', posicao: 'Meia', numero: 7 }).ok).toBe(false)
  })

  it('bloqueia quando o elenco atinge o limite da modalidade', () => {
    const limite = regrasDe('basquete').elenco.max
    const cheio = Array.from({ length: limite }, (_, i) => atleta(i + 1, 'Ala'))

    const resultado = validarVinculo(equipe('basquete'), cheio, {
      nome: 'Sobrando',
      posicao: 'Ala',
      numero: 99,
    })

    expect(resultado.ok).toBe(false)
    expect(resultado.erros.some((e) => e.includes('Elenco cheio'))).toBe(true)
  })
})

describe('agruparPorPosicao', () => {
  it('agrupa na ordem oficial da modalidade e ordena por número', () => {
    const grupos = agruparPorPosicao(equipe('futebol'), [
      atleta(10, 'Meia'),
      atleta(1, 'Goleiro'),
      atleta(5, 'Meia'),
    ])

    expect(grupos.map((g) => g.posicao)).toEqual(['Goleiro', 'Meia'])
    expect(grupos[1]!.atletas.map((a) => a.numero)).toEqual([5, 10])
  })

  it('não cria grupo vazio', () => {
    const grupos = agruparPorPosicao(equipe('futebol'), [atleta(1, 'Goleiro')])

    expect(grupos).toHaveLength(1)
  })

  it('joga posição desconhecida em "Outros" em vez de esconder o atleta', () => {
    const grupos = agruparPorPosicao(equipe('volei'), [atleta(7, 'Ponta-esquerda')])

    expect(grupos.map((g) => g.posicao)).toEqual(['Outros'])
    expect(grupos[0]!.atletas[0]!.numero).toBe(7)
  })
})

describe('elencoIncompleto', () => {
  it('avisa abaixo do mínimo da modalidade', () => {
    expect(elencoIncompleto(equipe('futebol'), [atleta(1, 'Goleiro')])).toBe(true)

    const minimo = regrasDe('basquete').elenco.min
    const completo = Array.from({ length: minimo }, (_, i) => atleta(i + 1, 'Ala'))
    expect(elencoIncompleto(equipe('basquete'), completo)).toBe(false)
  })
})

describe('idadeEm', () => {
  it('calcula a idade na data de referência', () => {
    expect(idadeEm('2000-05-10', '2026-08-11')).toBe(26)
  })

  it('desconta quando o aniversário ainda não chegou', () => {
    expect(idadeEm('2000-12-31', '2026-08-11')).toBe(25)
  })

  it('devolve null para data inválida', () => {
    expect(idadeEm('não é data', '2026-08-11')).toBeNull()
  })
})
