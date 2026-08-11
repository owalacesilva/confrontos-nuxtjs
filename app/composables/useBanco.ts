import { bancoInicial, type Banco } from '~/data/db'

/**
 * Estado único da aplicação. Todos os composables de dados leem e escrevem
 * aqui; o plugin `persistencia` cuida de salvar/restaurar no localStorage.
 */
export function useBanco() {
  return useState<Banco>('confrontos:banco', () => bancoInicial())
}

/** Referência de "agora" usada nas validações de data. */
export function agora(): string {
  return new Date().toISOString()
}
