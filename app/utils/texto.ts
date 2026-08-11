import type { Regiao } from '~/types'

/** Normaliza para busca: sem acento, sem caixa, sem espaço nas pontas. */
export function normalizar(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}

export function contemTexto(alvo: string, termo: string): boolean {
  const t = normalizar(termo)
  if (!t) return true
  return normalizar(alvo).includes(t)
}

/** Iniciais usadas no brasão gerado quando a equipe não enviou imagem. */
export function iniciais(nome: string, maximo = 2): string {
  const palavras = nome
    .split(/\s+/)
    .filter((p) => p.length > 2 || /^[A-Z]{2,}$/.test(p))
  const base = palavras.length ? palavras : nome.split(/\s+/)
  return base
    .slice(0, maximo)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
}

export function formatarRegiao(regiao: Regiao): string {
  return `${regiao.bairro}, ${regiao.cidade} — ${regiao.uf}`
}

export function formatarData(iso: string): string {
  const data = new Date(iso)
  if (Number.isNaN(data.getTime())) return '—'
  return data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export function formatarDataHora(iso: string): string {
  const data = new Date(iso)
  if (Number.isNaN(data.getTime())) return '—'
  return data.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatarDataCurta(iso: string): string {
  const data = new Date(iso)
  if (Number.isNaN(data.getTime())) return '—'
  return data.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
}

export function anoDe(iso: string): string {
  const data = new Date(iso)
  return Number.isNaN(data.getTime()) ? '—' : String(data.getUTCFullYear())
}

export function formatarPercentual(valor: number): string {
  return `${valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`
}

/**
 * Escolhe texto claro ou escuro sobre uma cor de fundo, para o cabeçalho do
 * clube não perder contraste com as cores oficiais cadastradas.
 */
export function corDeTextoSobre(hex: string): '#ffffff' | '#1a1a1a' {
  const limpo = hex.replace('#', '')
  const completo =
    limpo.length === 3
      ? limpo
          .split('')
          .map((c) => c + c)
          .join('')
      : limpo
  if (completo.length !== 6) return '#ffffff'
  const r = parseInt(completo.slice(0, 2), 16)
  const g = parseInt(completo.slice(2, 4), 16)
  const b = parseInt(completo.slice(4, 6), 16)
  // Luminância relativa (WCAG), simplificada com a aproximação sRGB.
  const luminancia = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
  return luminancia > 0.6 ? '#1a1a1a' : '#ffffff'
}
