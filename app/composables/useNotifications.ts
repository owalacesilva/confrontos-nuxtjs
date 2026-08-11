export type ToastKind = 'success' | 'error' | 'info'

/** Short action feedback, using the Materialize toast. */
export function useNotifications() {
  const { $toast } = useNuxtApp()

  function notify(text: string, kind: ToastKind = 'info'): void {
    const className =
      kind === 'success' ? 'toast-success' : kind === 'error' ? 'toast-error' : 'toast-info'
    if (typeof $toast === 'function') {
      ;($toast as (text: string, classes?: string) => void)(text, className)
    }
  }

  return { notify }
}
