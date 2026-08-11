import { classificarDesafios, contarPendencias, validarDesafio } from '~/utils/desafio'
import type { Categoria, Confronto, Desafio, Equipe, Modalidade } from '~/types'

const AGORA = '2026-08-11T12:00:00-03:00'

function equipe(id: string, modalidade: Modalidade = 'futebol', categoria: Categoria = 'adulto'): Equipe {
  return {
    id,
    nome: id,
    brasaoUrl: null,
    cores: { primaria: '#000000', secundaria: '#ffffff' },
    fundacao: '2020-01-01',
    cartolaId: 'c-01',
    modalidade,
    sexo: 'masculino',
    categoria,
    estilo: 'competitivo',
    regiao: { bairro: 'Centro', cidade: 'São Paulo', uf: 'SP' },
    localId: null,
  }
}

function desafio(id: string, desafianteId: string, desafiadoId: string, status: Desafio['status']): Desafio {
  return {
    id,
    desafianteId,
    desafiadoId,
    data: '2026-09-01T15:00:00-03:00',
    localId: null,
    mensagem: '',
    status,
    motivo: null,
    criadoEm: '2026-08-01T10:00:00-03:00',
    confrontoId: null,
  }
}

const casa = equipe('casa')
const fora = equipe('fora')
const contextoVazio = { confrontos: [], desafios: [], agora: AGORA }

const baseEntrada = {
  desafiante: casa,
  desafiado: fora,
  data: '2026-09-01T15:00:00-03:00',
  localId: null,
  mensagem: 'Bora?',
}

describe('validarDesafio', () => {
  it('aceita desafio compatível com data futura', () => {
    expect(validarDesafio(baseEntrada, contextoVazio)).toEqual({ ok: true, erros: [] })
  })

  it('bloqueia modalidades diferentes com mensagem explícita', () => {
    const resultado = validarDesafio(
      { ...baseEntrada, desafiado: equipe('volei', 'volei') },
      contextoVazio,
    )

    expect(resultado.ok).toBe(false)
    expect(resultado.erros.join(' ')).toContain('Futebol')
    expect(resultado.erros.join(' ')).toContain('Vôlei')
  })

  it('bloqueia categorias incompatíveis', () => {
    const resultado = validarDesafio(
      { ...baseEntrada, desafiado: equipe('sub', 'futebol', 'sub-17') },
      contextoVazio,
    )

    expect(resultado.ok).toBe(false)
    expect(resultado.erros.some((e) => e.includes('Categorias incompatíveis'))).toBe(true)
  })

  it('bloqueia desafio contra a própria equipe', () => {
    const resultado = validarDesafio({ ...baseEntrada, desafiado: casa }, contextoVazio)

    expect(resultado.erros).toContain('Uma equipe não pode desafiar a si mesma.')
  })

  it('rejeita data no passado', () => {
    const resultado = validarDesafio(
      { ...baseEntrada, data: '2026-08-01T15:00:00-03:00' },
      contextoVazio,
    )

    expect(resultado.ok).toBe(false)
    expect(resultado.erros).toContain('A data do amistoso precisa estar no futuro.')
  })

  it('exige data válida', () => {
    expect(validarDesafio({ ...baseEntrada, data: '' }, contextoVazio).erros).toContain(
      'Informe a data e a hora do amistoso.',
    )
  })

  it('impede duplicidade quando já existe pendente entre as duas, em qualquer direção', () => {
    const pendente = desafio('ds-01', fora.id, casa.id, 'pendente')
    const resultado = validarDesafio(baseEntrada, { ...contextoVazio, desafios: [pendente] })

    expect(resultado.ok).toBe(false)
    expect(resultado.erros).toContain('Já existe um desafio pendente entre estas duas equipes.')
  })

  it('desafio já recusado não impede um novo', () => {
    const recusado = desafio('ds-01', fora.id, casa.id, 'recusado')

    expect(validarDesafio(baseEntrada, { ...contextoVazio, desafios: [recusado] }).ok).toBe(true)
  })

  it('impede conflito de horário com confronto já marcado', () => {
    const confronto: Confronto = {
      id: 'cf-01',
      modalidade: 'futebol',
      tipo: 'oficial',
      competicaoId: 'cp-01',
      rodada: 3,
      mandanteId: casa.id,
      visitanteId: 'terceiro',
      data: '2026-09-01T15:30:00-03:00',
      localId: null,
      status: 'agendado',
      placar: null,
    }

    const resultado = validarDesafio(baseEntrada, { ...contextoVazio, confrontos: [confronto] })

    expect(resultado.ok).toBe(false)
    expect(resultado.erros).toContain('Uma das equipes já tem confronto marcado nesse horário.')
  })

  it('confronto encerrado no mesmo horário não é conflito', () => {
    const confronto: Confronto = {
      id: 'cf-01',
      modalidade: 'futebol',
      tipo: 'oficial',
      competicaoId: 'cp-01',
      rodada: 3,
      mandanteId: casa.id,
      visitanteId: 'terceiro',
      data: '2026-09-01T15:00:00-03:00',
      localId: null,
      status: 'encerrado',
      placar: { mandante: 1, visitante: 0 },
    }

    expect(validarDesafio(baseEntrada, { ...contextoVazio, confrontos: [confronto] }).ok).toBe(true)
  })

  it('acumula todos os erros de uma vez', () => {
    const resultado = validarDesafio(
      { ...baseEntrada, desafiado: equipe('outro', 'basquete', 'master'), data: '2020-01-01T10:00:00-03:00' },
      contextoVazio,
    )

    expect(resultado.erros).toHaveLength(3)
  })
})

describe('classificarDesafios', () => {
  const desafios = [
    desafio('ds-01', 'rival', 'minha', 'pendente'),
    desafio('ds-02', 'minha', 'rival', 'pendente'),
    desafio('ds-03', 'minha', 'rival', 'aceito'),
    desafio('ds-04', 'rival', 'minha', 'recusado'),
    desafio('ds-05', 'terceiro', 'quarto', 'pendente'),
  ]

  it('separa recebidos, enviados e histórico ignorando desafios de terceiros', () => {
    const caixas = classificarDesafios(desafios, ['minha'])

    expect(caixas.recebidos.map((d) => d.id)).toEqual(['ds-01'])
    expect(caixas.enviados.map((d) => d.id)).toEqual(['ds-02'])
    expect(caixas.historico.map((d) => d.id).sort()).toEqual(['ds-03', 'ds-04'])
  })

  it('conta só os recebidos pendentes como pendência', () => {
    expect(contarPendencias(desafios, ['minha'])).toBe(1)
    expect(contarPendencias(desafios, [])).toBe(0)
  })

  it('ordena cada caixa do mais recente para o mais antigo', () => {
    const antigos = [
      { ...desafio('ds-a', 'rival', 'minha', 'pendente'), criadoEm: '2026-07-01T10:00:00-03:00' },
      { ...desafio('ds-b', 'rival', 'minha', 'pendente'), criadoEm: '2026-08-05T10:00:00-03:00' },
    ]

    expect(classificarDesafios(antigos, ['minha']).recebidos.map((d) => d.id)).toEqual(['ds-b', 'ds-a'])
  })
})
