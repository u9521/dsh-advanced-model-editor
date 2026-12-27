import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ComponentType,
  type ReactElement,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'

export interface DocumentPortalProps {
  readonly children?: ReactNode
  readonly onKeyDown?: (event: KeyboardEvent) => void
  readonly onKeyDownCapture?: (event: KeyboardEvent) => void
}

export type DocumentPortalComponent = ComponentType<DocumentPortalProps>
export type DocumentPortalFactory = () => DocumentPortalComponent

const DefaultDocumentPortal: DocumentPortalComponent = ({
  children,
  onKeyDown,
  onKeyDownCapture,
}): ReactElement | null => {
  const [target, setTarget] = useState<HTMLElement | null>(() =>
    typeof document !== 'undefined' ? document.body : null,
  )

  useEffect(() => {
    setTarget(typeof document !== 'undefined' ? document.body : null)
  }, [])

  useEffect(() => {
    if (typeof document === 'undefined') return
    const handleKeyDown = (event: KeyboardEvent): void => {
      onKeyDown?.(event)
    }
    const handleKeyDownCapture = (event: KeyboardEvent): void => {
      onKeyDownCapture?.(event)
    }
    document.addEventListener('keydown', handleKeyDown)
    if (onKeyDownCapture !== undefined) {
      document.addEventListener('keydown', handleKeyDownCapture, true)
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      if (onKeyDownCapture !== undefined) {
        document.removeEventListener('keydown', handleKeyDownCapture, true)
      }
    }
  }, [onKeyDown, onKeyDownCapture])

  if (target === null) return null
  return createPortal(children, target) as ReactElement
}

const PortalContext = createContext<DocumentPortalComponent>(
  DefaultDocumentPortal,
)

export interface PortalProviderProps {
  /** Host-injected useDocumentPortal hook; omitted falls back to document.body. */
  useDocumentPortal?: DocumentPortalFactory
  children: ReactNode
}

function HostPortalProvider({
  useDocumentPortal,
  children,
}: {
  useDocumentPortal: DocumentPortalFactory
  children: ReactNode
}) {
  const portalComponent = useDocumentPortal()
  return (
    <PortalContext.Provider value={portalComponent}>
      {children}
    </PortalContext.Provider>
  )
}

export function PortalProvider({
  useDocumentPortal,
  children,
}: PortalProviderProps) {
  if (!useDocumentPortal) {
    return (
      <PortalContext.Provider value={DefaultDocumentPortal}>
        {children}
      </PortalContext.Provider>
    )
  }
  return (
    <HostPortalProvider useDocumentPortal={useDocumentPortal}>
      {children}
    </HostPortalProvider>
  )
}

/** Returns the document portal component for rendering modal overlays. */
export function usePortalRoot(): DocumentPortalComponent {
  return useContext(PortalContext)
}

/** Alias kept consistent with the sibling reference plugins. */
export function useDocumentPortalComponent(): DocumentPortalComponent {
  return usePortalRoot()
}

/** Returns document.body on the client and null during SSR. */
export function usePortalTarget(): HTMLElement | null {
  const [target, setTarget] = useState<HTMLElement | null>(() =>
    typeof document !== 'undefined' ? document.body : null,
  )
  useEffect(() => {
    setTarget(typeof document !== 'undefined' ? document.body : null)
  }, [])
  return target
}
