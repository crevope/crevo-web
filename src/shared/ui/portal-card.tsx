import * as React from 'react'
import { cn } from '@/shared/lib/utils'

/**
 * Las clases de la tarjeta del portal, para las pantallas que todavia arman el
 * div a mano. Estaba copiada como `cardCls` en nueve archivos: una sola
 * definicion evita que se vayan separando. En codigo nuevo, usa `PortalCard`.
 */
export const portalCardCls = 'rounded-lg border border-brand-border bg-white dark:bg-brand-card'

/**
 * La tarjeta del portal del cliente. Existe porque la misma cadena de clases
 * estaba repetida como `cardCls` en nueve pantallas.
 *
 * No usa la `Card` de shadcn tal cual a proposito: esa trae `rounded-xl`,
 * `border` y `bg-card`, y cambiarla aqui alteraria el aspecto de todo el
 * portal. Estas clases son exactamente las que ya habia, asi que el cambio es
 * invisible en pantalla. Unificarlas con `Card` es una decision de sistema de
 * disenio aparte.
 */
const PortalCard = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn(portalCardCls, className)} {...props} />
  ),
)
PortalCard.displayName = 'PortalCard'

export { PortalCard }
