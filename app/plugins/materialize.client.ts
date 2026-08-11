/**
 * Materialize JS components.
 *
 * They only exist on the client (importing the module touches `document`) and
 * need to be initialized against an element in the DOM — which is why the
 * screens initialize inside `onMounted`, never in setup.
 */
import { Dropdown, Modal, Sidenav, Tabs, Toast, Tooltip } from '@materializecss/materialize'

export default defineNuxtPlugin(() => {
  return {
    provide: {
      materialize: { Dropdown, Modal, Sidenav, Tabs, Tooltip },
      toast: (text: string, classes = '') => {
        new Toast({ text, classes: ['app-toast', classes].filter(Boolean).join(' ') })
      },
    },
  }
})
