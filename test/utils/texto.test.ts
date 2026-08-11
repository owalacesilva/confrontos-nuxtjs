import {
  anoDe,
  contemTexto,
  corDeTextoSobre,
  formatarPercentual,
  formatarRegiao,
  iniciais,
  normalizar,
} from '~/utils/texto'

describe('normalizar e contemTexto', () => {
  it('remove acento e caixa', () => {
    expect(normalizar('  Grêmio VILA Mariana ')).toBe('gremio vila mariana')
  })

  it('compara sem acento nos dois lados', () => {
    expect(contemTexto('Tatuapé Futebol Clube', 'tatuape')).toBe(true)
    expect(contemTexto('Vôlei', 'volei')).toBe(true)
    expect(contemTexto('Pinheiros', 'osasco')).toBe(false)
  })

  it('termo vazio casa com tudo', () => {
    expect(contemTexto('qualquer', '')).toBe(true)
    expect(contemTexto('qualquer', '   ')).toBe(true)
  })
})

describe('iniciais', () => {
  it('usa as duas primeiras palavras significativas', () => {
    expect(iniciais('Grêmio Vila Mariana')).toBe('GV')
    expect(iniciais('Osasco Bulldogs')).toBe('OB')
  })

  it('funciona com nome de uma palavra', () => {
    expect(iniciais('Confrontos')).toBe('C')
  })
})

describe('corDeTextoSobre', () => {
  it('escolhe texto claro em fundo escuro e escuro em fundo claro', () => {
    expect(corDeTextoSobre('#0b3d91')).toBe('#ffffff')
    expect(corDeTextoSobre('#ffffff')).toBe('#1a1a1a')
    expect(corDeTextoSobre('#f9a825')).toBe('#1a1a1a')
  })

  it('aceita hex de três dígitos e cai no claro para valor inválido', () => {
    expect(corDeTextoSobre('#000')).toBe('#ffffff')
    expect(corDeTextoSobre('nada')).toBe('#ffffff')
  })
})

describe('formatação', () => {
  it('formata região e percentual em pt-BR', () => {
    expect(formatarRegiao({ bairro: 'Savassi', cidade: 'Belo Horizonte', uf: 'MG' })).toBe(
      'Savassi, Belo Horizonte — MG',
    )
    expect(formatarPercentual(66.66)).toBe('66,7%')
  })

  it('extrai o ano e protege contra data inválida', () => {
    expect(anoDe('2014-03-12')).toBe('2014')
    expect(anoDe('sem data')).toBe('—')
  })
})
