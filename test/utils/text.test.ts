import {
  formatPercentage,
  formatRegion,
  includesText,
  initials,
  normalize,
  textColorOn,
  yearOf,
} from '~/utils/text'

describe('normalize and includesText', () => {
  it('strips accents and case', () => {
    expect(normalize('  Grêmio VILA Mariana ')).toBe('gremio vila mariana')
  })

  it('compares without accents on both sides', () => {
    expect(includesText('Tatuapé Football Club', 'tatuape')).toBe(true)
    expect(includesText('Vôlei', 'volei')).toBe(true)
    expect(includesText('Pinheiros', 'osasco')).toBe(false)
  })

  it('matches everything on an empty term', () => {
    expect(includesText('anything', '')).toBe(true)
    expect(includesText('anything', '   ')).toBe(true)
  })
})

describe('initials', () => {
  it('uses the first two meaningful words', () => {
    expect(initials('Grêmio Vila Mariana')).toBe('GV')
    expect(initials('Osasco Bulldogs')).toBe('OB')
  })

  it('works with a single-word name', () => {
    expect(initials('Confrontos')).toBe('C')
  })
})

describe('textColorOn', () => {
  it('picks light text on a dark background and dark text on a light one', () => {
    expect(textColorOn('#0b3d91')).toBe('#ffffff')
    expect(textColorOn('#ffffff')).toBe('#1a1a1a')
    expect(textColorOn('#f9a825')).toBe('#1a1a1a')
  })

  it('accepts three-digit hex and falls back to light for invalid input', () => {
    expect(textColorOn('#000')).toBe('#ffffff')
    expect(textColorOn('nope')).toBe('#ffffff')
  })
})

describe('formatting', () => {
  it('formats region and percentage', () => {
    expect(formatRegion({ neighborhood: 'Savassi', city: 'Belo Horizonte', state: 'MG' })).toBe(
      'Savassi, Belo Horizonte — MG',
    )
    expect(formatPercentage(66.66)).toBe('66.7%')
  })

  it('extracts the year and guards against an invalid date', () => {
    expect(yearOf('2014-03-12')).toBe('2014')
    expect(yearOf('no date')).toBe('—')
  })
})
