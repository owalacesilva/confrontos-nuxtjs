export type TipoAviso = 'ok' | 'erro' | 'info'

/** Feedback curto de ação, usando o toast do Materialize. */
export function useNotificacao() {
  const { $toast } = useNuxtApp()

  function avisar(texto: string, tipo: TipoAviso = 'info'): void {
    const classe = tipo === 'ok' ? 'toast-ok' : tipo === 'erro' ? 'toast-erro' : 'toast-info'
    if (typeof $toast === 'function') {
      ;($toast as (texto: string, classes?: string) => void)(texto, classe)
    }
  }

  return { avisar }
}
