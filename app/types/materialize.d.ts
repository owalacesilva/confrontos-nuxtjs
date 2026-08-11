/**
 * Tipos dos componentes JS do Materialize que o app usa.
 *
 * O pacote publica `dist/js/materialize.d.ts`, mas o mapa de `exports` do
 * package.json não expõe esse caminho, então o TypeScript não alcança as
 * tipagens oficiais. Em vez de silenciar com `any`, declaramos aqui exatamente
 * a superfície que consumimos — se um dia o pacote corrigir o `exports`, este
 * arquivo pode ser apagado.
 */
declare module '@materializecss/materialize' {
  interface InstanciaMaterialize {
    destroy(): void
  }

  interface OpcoesSidenav {
    edge?: 'left' | 'right'
    draggable?: boolean
    onOpenStart?: () => void
    onCloseEnd?: () => void
  }

  export class Sidenav implements InstanciaMaterialize {
    static init(el: HTMLElement, options?: Partial<OpcoesSidenav>): Sidenav
    isOpen: boolean
    open(): void
    close(): void
    destroy(): void
  }

  interface OpcoesDropdown {
    alignment?: 'left' | 'right'
    constrainWidth?: boolean
    coverTrigger?: boolean
    closeOnClick?: boolean
    hover?: boolean
  }

  export class Dropdown implements InstanciaMaterialize {
    static init(el: HTMLElement, options?: Partial<OpcoesDropdown>): Dropdown
    isOpen: boolean
    open(): void
    close(): void
    recalculateDimensions(): void
    destroy(): void
  }

  interface OpcoesModal {
    dismissible?: boolean
    opacity?: number
    inDuration?: number
    outDuration?: number
    onOpenStart?: () => void
    onOpenEnd?: () => void
    onCloseStart?: () => void
    onCloseEnd?: () => void
  }

  export class Modal implements InstanciaMaterialize {
    static init(el: HTMLElement, options?: Partial<OpcoesModal>): Modal
    isOpen: boolean
    open(): void
    close(): void
    destroy(): void
  }

  interface OpcoesTabs {
    duration?: number
    swipeable?: boolean
    onShow?: (el: HTMLElement) => void
  }

  export class Tabs implements InstanciaMaterialize {
    static init(el: HTMLElement, options?: Partial<OpcoesTabs>): Tabs
    select(id: string): void
    updateTabIndicator(): void
    destroy(): void
  }

  interface OpcoesTooltip {
    position?: 'top' | 'right' | 'bottom' | 'left'
    enterDelay?: number
    exitDelay?: number
    html?: string
  }

  export class Tooltip implements InstanciaMaterialize {
    static init(el: HTMLElement, options?: Partial<OpcoesTooltip>): Tooltip
    open(): void
    close(): void
    destroy(): void
  }

  interface OpcoesToast {
    text: string
    displayLength?: number
    inDuration?: number
    outDuration?: number
    classes?: string
    completeCallback?: () => void
  }

  export class Toast {
    constructor(options: Partial<OpcoesToast>)
    static dismissAll(): void
    dismiss(): void
  }
}
