/**
 * Componentes JS do Materialize.
 *
 * Só existem no cliente (o import mexe em `document` ao carregar) e precisam de
 * inicialização explícita sobre um elemento — por isso as telas inicializam
 * dentro de `onMounted`, nunca no setup.
 */
import { Dropdown, Modal, Sidenav, Tabs, Toast, Tooltip } from '@materializecss/materialize'

export default defineNuxtPlugin(() => {
  return {
    provide: {
      materialize: { Dropdown, Modal, Sidenav, Tabs, Tooltip },
      toast: (texto: string, classes = '') => {
        new Toast({ text: texto, classes: ['toast-confrontos', classes].filter(Boolean).join(' ') })
      },
    },
  }
})
