/**
 * El unico vocabulario de estados del portal. Cada etiqueta dice que toca
 * ahora, no como se llama el estado por dentro: «Aprobado» y «Firmado» no le
 * decian al cliente que la pelota estaba en su tejado, y el mismo prestamo
 * se anunciaba de dos maneras segun la pantalla.
 *
 * El cliente no debe dinero hasta ACTIVE: las cuatro primeras etiquetas
 * tienen que dejarlo claro.
 */
export const LOAN_STATUS_LABELS: Record<string, string> = {
  PENDING: 'En revisión',
  EVALUATING: 'En evaluación',
  APPROVED: 'Por firmar',
  REJECTED: 'Rechazado',
  SIGNED: 'Por desembolsar',
  DISBURSED: 'Transferencia en camino',
  ACTIVE: 'Activo',
  OVERDUE: 'Vencido',
  PAID: 'Pagado',
  CANCELLED: 'Cancelado',
}

export const PAYMENT_METHODS = [
  { value: 'CARD', label: 'Tarjeta', icon: '💳' },
  { value: 'YAPE', label: 'Yape', icon: '📱' },
  { value: 'PLIN', label: 'Plin', icon: '📲' },
  { value: 'BANK_TRANSFER', label: 'Transferencia', icon: '🏦' },
  { value: 'CASH', label: 'Efectivo', icon: '💵' },
] as const

export const CURRENT_YEAR = new Date().getFullYear()
