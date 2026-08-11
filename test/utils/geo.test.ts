import { coordenadaDe, dentroDoRaio, distanciaKm, formatarDistancia, ordenarPorProximidade } from '~/utils/geo'
import type { Equipe, Regiao } from '~/types'

const VILA_MARIANA = { lat: -23.5893, lng: -46.6345 }
const PINHEIROS = { lat: -23.5646, lng: -46.702 }
const COPACABANA = { lat: -22.9711, lng: -43.1822 }

function equipe(id: string, nome: string, regiao: Regiao): Equipe {
  return {
    id,
    nome,
    brasaoUrl: null,
    cores: { primaria: '#000000', secundaria: '#ffffff' },
    fundacao: '2020-01-01',
    cartolaId: 'c-01',
    modalidade: 'futebol',
    sexo: 'masculino',
    categoria: 'adulto',
    estilo: 'competitivo',
    regiao,
    localId: null,
  }
}

describe('distanciaKm', () => {
  it('é zero entre o mesmo ponto', () => {
    expect(distanciaKm(VILA_MARIANA, VILA_MARIANA)).toBe(0)
  })

  it('calcula bairros vizinhos de São Paulo em poucos km', () => {
    const distancia = distanciaKm(VILA_MARIANA, PINHEIROS)

    expect(distancia).toBeGreaterThan(6)
    expect(distancia).toBeLessThan(9)
  })

  it('calcula São Paulo–Rio de Janeiro em torno de 360 km', () => {
    const distancia = distanciaKm(VILA_MARIANA, COPACABANA)

    expect(distancia).toBeGreaterThan(340)
    expect(distancia).toBeLessThan(380)
  })

  it('é simétrica', () => {
    expect(distanciaKm(PINHEIROS, COPACABANA)).toBe(distanciaKm(COPACABANA, PINHEIROS))
  })
})

describe('coordenadaDe', () => {
  it('devolve null quando a região não tem coordenadas', () => {
    expect(coordenadaDe({ bairro: 'Itaquera', cidade: 'São Paulo', uf: 'SP' })).toBeNull()
    expect(coordenadaDe(null)).toBeNull()
  })
})

describe('ordenarPorProximidade', () => {
  const perto = equipe('perto', 'Perto', { bairro: 'Pinheiros', cidade: 'São Paulo', uf: 'SP', ...PINHEIROS })
  const longe = equipe('longe', 'Longe', { bairro: 'Copacabana', cidade: 'Rio de Janeiro', uf: 'RJ', ...COPACABANA })
  const semCoordenada = equipe('sem', 'Sem coordenada', { bairro: 'Itaquera', cidade: 'São Paulo', uf: 'SP' })

  it('ordena do mais próximo ao mais distante e joga sem-coordenada para o fim', () => {
    const resultado = ordenarPorProximidade([longe, semCoordenada, perto], VILA_MARIANA)

    expect(resultado.map((r) => r.equipe.id)).toEqual(['perto', 'longe', 'sem'])
    expect(resultado[2]!.distanciaKm).toBeNull()
  })

  it('sem origem não calcula distância nem reordena', () => {
    const resultado = ordenarPorProximidade([longe, perto], null)

    expect(resultado.map((r) => r.equipe.id)).toEqual(['longe', 'perto'])
    expect(resultado.every((r) => r.distanciaKm === null)).toBe(true)
  })

  it('não descarta ninguém da lista', () => {
    expect(ordenarPorProximidade([longe, semCoordenada, perto], VILA_MARIANA)).toHaveLength(3)
  })
})

describe('dentroDoRaio', () => {
  const itens = [
    { equipe: equipe('a', 'A', { bairro: 'x', cidade: 'y', uf: 'SP' }), distanciaKm: 3 },
    { equipe: equipe('b', 'B', { bairro: 'x', cidade: 'y', uf: 'SP' }), distanciaKm: 40 },
    { equipe: equipe('c', 'C', { bairro: 'x', cidade: 'y', uf: 'SP' }), distanciaKm: null },
  ]

  it('raio zero significa sem limite', () => {
    expect(dentroDoRaio(itens, 0)).toHaveLength(3)
  })

  it('corta por distância mas mantém quem não tem coordenada cadastrada', () => {
    const resultado = dentroDoRaio(itens, 15)

    expect(resultado.map((i) => i.equipe.id)).toEqual(['a', 'c'])
  })
})

describe('formatarDistancia', () => {
  it('usa metros abaixo de 1 km, km acima e texto próprio para ausência', () => {
    expect(formatarDistancia(0.4)).toBe('400 m')
    expect(formatarDistancia(7.4)).toBe('7,4 km')
    expect(formatarDistancia(null)).toBe('distância não informada')
  })
})
