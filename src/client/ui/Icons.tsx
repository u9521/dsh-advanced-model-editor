import type { ReactNode, SVGProps } from 'react'

export interface IconProps extends Omit<
  SVGProps<SVGSVGElement>,
  'width' | 'height' | 'strokeWidth'
> {
  size?: number
  strokeWidth?: number
}

function IconBase({
  size = 16,
  strokeWidth = 1.3,
  children,
  ...rest
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={true}
      focusable={false}
      {...rest}
    >
      {children}
    </svg>
  )
}

export function IconRefresh(props: IconProps) {
  return (
    <IconBase {...props}>
      <path
        vectorEffect="non-scaling-stroke"
        d="M13.5 3.6v2.8h-2.8M2.5 12.4V9.6h2.8"
      />
      <path
        vectorEffect="non-scaling-stroke"
        d="M12.9 9.7a5.3 5.3 0 0 1-9.3 1.4M3.1 6.3a5.3 5.3 0 0 1 9.3-1.4"
      />
    </IconBase>
  )
}

export function IconPlus(props: IconProps) {
  return (
    <IconBase {...props}>
      <path vectorEffect="non-scaling-stroke" d="M8 3.2v9.6M3.2 8h9.6" />
    </IconBase>
  )
}

export function IconCopy(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect
        vectorEffect="non-scaling-stroke"
        x="5.6"
        y="5.6"
        width="7.8"
        height="7.8"
        rx="1.2"
      />
      <path
        vectorEffect="non-scaling-stroke"
        d="M10.4 5.6V3.8c0-.66-.54-1.2-1.2-1.2H3.8c-.66 0-1.2.54-1.2 1.2v5.4c0 .66.54 1.2 1.2 1.2h1.8"
      />
    </IconBase>
  )
}

export function IconTrash(props: IconProps) {
  return (
    <IconBase {...props}>
      <path
        vectorEffect="non-scaling-stroke"
        d="M2.6 4.2h10.8M6 4.2V2.8c0-.44.36-.8.8-.8h2.4c.44 0 .8.36.8.8v1.4"
      />
      <path
        vectorEffect="non-scaling-stroke"
        d="M4.2 4.2l.6 8.8c.04.56.5 1 1.06 1h4.28c.56 0 1.02-.44 1.06-1l.6-8.8M6.8 7.2v4M9.2 7.2v4"
      />
    </IconBase>
  )
}

export function IconClose(props: IconProps) {
  return (
    <IconBase {...props}>
      <path vectorEffect="non-scaling-stroke" d="M4 4l8 8M12 4l-8 8" />
    </IconBase>
  )
}

export function IconChevronDown(props: IconProps) {
  return (
    <IconBase {...props}>
      <path vectorEffect="non-scaling-stroke" d="M4.2 6.2L8 10l3.8-3.8" />
    </IconBase>
  )
}

export function IconChevronRight(props: IconProps) {
  return (
    <IconBase {...props}>
      <path vectorEffect="non-scaling-stroke" d="M6.2 4.2L10 8l-3.8 3.8" />
    </IconBase>
  )
}

export function IconSearch(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle vectorEffect="non-scaling-stroke" cx="7" cy="7" r="4.5" />
      <path vectorEffect="non-scaling-stroke" d="M10.3 10.3L13.5 13.5" />
    </IconBase>
  )
}

export function IconCheck(props: IconProps) {
  return (
    <IconBase {...props}>
      <path vectorEffect="non-scaling-stroke" d="M3 8.4l3.3 3.3L13 4.6" />
    </IconBase>
  )
}

export function IconInfo(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle vectorEffect="non-scaling-stroke" cx="8" cy="8" r="5.6" />
      <path vectorEffect="non-scaling-stroke" d="M8 7.5v3.4M8 5.3h.01" />
    </IconBase>
  )
}

export function IconAlertTriangle(props: IconProps) {
  return (
    <IconBase {...props}>
      <path
        vectorEffect="non-scaling-stroke"
        d="M7.14 2.74a1 1 0 0 1 1.72 0l5.02 8.76A1 1 0 0 1 13.02 13H2.98a1 1 0 0 1-.86-1.5l5.02-8.76Z"
      />
      <path vectorEffect="non-scaling-stroke" d="M8 6.1v3M8 11.1h.01" />
    </IconBase>
  )
}

export function IconAlertCircle(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle vectorEffect="non-scaling-stroke" cx="8" cy="8" r="5.6" />
      <path vectorEffect="non-scaling-stroke" d="M8 5.2v3.4M8 11h.01" />
    </IconBase>
  )
}

export function IconCheckCircle(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle vectorEffect="non-scaling-stroke" cx="8" cy="8" r="5.6" />
      <path vectorEffect="non-scaling-stroke" d="M5.6 8.2l1.65 1.65L10.5 6.4" />
    </IconBase>
  )
}

export function IconKey(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle vectorEffect="non-scaling-stroke" cx="5.5" cy="10.5" r="3.2" />
      <path
        vectorEffect="non-scaling-stroke"
        d="M7.8 8.2l5.4-5.4M11.2 4.8l1.8 1.8M9.6 6.4l1.6 1.6"
      />
    </IconBase>
  )
}

export function IconLayers(props: IconProps) {
  return (
    <IconBase {...props}>
      <path
        vectorEffect="non-scaling-stroke"
        d="M8 2.2l5.8 3.1L8 8.4 2.2 5.3 8 2.2Z"
      />
      <path
        vectorEffect="non-scaling-stroke"
        d="M2.2 8.2L8 11.3l5.8-3.1M2.2 11L8 14.1l5.8-3.1"
      />
    </IconBase>
  )
}

export function IconSliders(props: IconProps) {
  return (
    <IconBase {...props}>
      <path
        vectorEffect="non-scaling-stroke"
        d="M2.2 4h3.3M8.5 4h5.3M2.2 8h7.3M12.5 8h1.3M2.2 12h4.3M9.5 12h4.3"
      />
      <circle vectorEffect="non-scaling-stroke" cx="7" cy="4" r="1.5" />
      <circle vectorEffect="non-scaling-stroke" cx="11" cy="8" r="1.5" />
      <circle vectorEffect="non-scaling-stroke" cx="8" cy="12" r="1.5" />
    </IconBase>
  )
}

export function IconCpu(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect
        vectorEffect="non-scaling-stroke"
        x="4.2"
        y="4.2"
        width="7.6"
        height="7.6"
        rx="1.2"
      />
      <rect
        vectorEffect="non-scaling-stroke"
        x="6.4"
        y="6.4"
        width="3.2"
        height="3.2"
        rx="0.4"
      />
      <path
        vectorEffect="non-scaling-stroke"
        d="M6 2v2.2M10 2v2.2M6 11.8V14M10 11.8V14M2 6h2.2M2 10h2.2M11.8 6H14M11.8 10H14"
      />
    </IconBase>
  )
}

export function IconRotateCcw(props: IconProps) {
  return (
    <IconBase {...props}>
      <path
        vectorEffect="non-scaling-stroke"
        d="M2.8 7.5a5.4 5.4 0 1 1 1.4 4.2"
      />
      <path vectorEffect="non-scaling-stroke" d="M2.8 3.5v4h4" />
    </IconBase>
  )
}

export const IconWarning = IconAlertTriangle
export const IconWarningTriangle = IconAlertTriangle
export const IconErrorCircle = IconAlertCircle

export function IconLoading({ className, ...rest }: IconProps) {
  const classes = ['dsh-ma-icon-spin', className].filter(Boolean).join(' ')
  return (
    <IconBase className={classes} {...rest}>
      <path
        vectorEffect="non-scaling-stroke"
        d="M8 2.4a5.6 5.6 0 1 1-5.1 3.3"
      />
    </IconBase>
  )
}

export const iconStyles = `
@keyframes dsh-ma-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.dsh-ma-icon-spin {
  animation: dsh-ma-spin 0.9s linear infinite;
}

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-icon-spin {
    animation: none;
  }
}
`
