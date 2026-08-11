/**
 * Types for the Materialize JS components this app uses.
 *
 * The package ships `dist/js/materialize.d.ts`, but the `exports` map in its
 * package.json does not expose that path, so TypeScript cannot reach the
 * official typings. Instead of silencing it with `any`, we declare exactly the
 * surface we consume here — if the package ever fixes its `exports`, this file
 * can be deleted.
 */
declare module '@materializecss/materialize' {
  interface MaterializeInstance {
    destroy(): void
  }

  interface SidenavOptions {
    edge?: 'left' | 'right'
    draggable?: boolean
    onOpenStart?: () => void
    onCloseEnd?: () => void
  }

  export class Sidenav implements MaterializeInstance {
    static init(el: HTMLElement, options?: Partial<SidenavOptions>): Sidenav
    isOpen: boolean
    open(): void
    close(): void
    destroy(): void
  }

  interface DropdownOptions {
    alignment?: 'left' | 'right'
    constrainWidth?: boolean
    coverTrigger?: boolean
    closeOnClick?: boolean
    hover?: boolean
  }

  export class Dropdown implements MaterializeInstance {
    static init(el: HTMLElement, options?: Partial<DropdownOptions>): Dropdown
    isOpen: boolean
    open(): void
    close(): void
    recalculateDimensions(): void
    destroy(): void
  }

  interface ModalOptions {
    dismissible?: boolean
    opacity?: number
    inDuration?: number
    outDuration?: number
    onOpenStart?: () => void
    onOpenEnd?: () => void
    onCloseStart?: () => void
    onCloseEnd?: () => void
  }

  export class Modal implements MaterializeInstance {
    static init(el: HTMLElement, options?: Partial<ModalOptions>): Modal
    isOpen: boolean
    open(): void
    close(): void
    destroy(): void
  }

  interface TabsOptions {
    duration?: number
    swipeable?: boolean
    onShow?: (el: HTMLElement) => void
  }

  export class Tabs implements MaterializeInstance {
    static init(el: HTMLElement, options?: Partial<TabsOptions>): Tabs
    select(id: string): void
    updateTabIndicator(): void
    destroy(): void
  }

  interface TooltipOptions {
    position?: 'top' | 'right' | 'bottom' | 'left'
    enterDelay?: number
    exitDelay?: number
    html?: string
  }

  export class Tooltip implements MaterializeInstance {
    static init(el: HTMLElement, options?: Partial<TooltipOptions>): Tooltip
    open(): void
    close(): void
    destroy(): void
  }

  interface ToastOptions {
    text: string
    displayLength?: number
    inDuration?: number
    outDuration?: number
    classes?: string
    completeCallback?: () => void
  }

  export class Toast {
    constructor(options: Partial<ToastOptions>)
    static dismissAll(): void
    dismiss(): void
  }
}
