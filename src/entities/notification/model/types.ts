import type { LucideIcon } from 'lucide-react'
import {
  Banknote,
  CircleCheck,
  CircleX,
  Clock,
  FileSignature,
  Hourglass,
  IdCard,
  MessageSquare,
  PartyPopper,
  TriangleAlert,
} from 'lucide-react'

export interface Notification {
  id: string
  title: string
  body: string
  type: NotificationType
  isRead: boolean
  createdAt: string
}

// Los once del enum del backend (domain/entities/Notification.ts). Si falta
// uno, su icono sale undefined y el cliente ve un cuadrado gris vacio.
export type NotificationType =
  | 'LOAN_APPROVED'
  | 'LOAN_REJECTED'
  | 'LOAN_DISBURSED'
  | 'PAYMENT_CONFIRMED'
  | 'PAYMENT_REMINDER'
  | 'LOAN_OVERDUE'
  | 'LOAN_PAID'
  | 'KYC_VERIFIED'
  | 'PENDING_LOAN_REVIEW'
  | 'LOAN_SIGNED'
  | 'CHAT_MESSAGE'

/** Icono y color por tipo. Son SVG, no emojis: un emoji lo dibuja cada
 *  sistema a su manera y canta a plantilla. El color va con el significado,
 *  no con el adorno. */
export const NOTIFICATION_ICONS: Record<NotificationType, { icon: LucideIcon; tone: string }> = {
  LOAN_APPROVED: { icon: CircleCheck, tone: 'text-emerald-500' },
  LOAN_REJECTED: { icon: CircleX, tone: 'text-red-500' },
  LOAN_DISBURSED: { icon: Banknote, tone: 'text-brand-accent' },
  PAYMENT_CONFIRMED: { icon: CircleCheck, tone: 'text-emerald-500' },
  PAYMENT_REMINDER: { icon: Clock, tone: 'text-brand-secondary' },
  LOAN_OVERDUE: { icon: TriangleAlert, tone: 'text-red-500' },
  LOAN_PAID: { icon: PartyPopper, tone: 'text-emerald-500' },
  KYC_VERIFIED: { icon: IdCard, tone: 'text-brand-accent' },
  PENDING_LOAN_REVIEW: { icon: Hourglass, tone: 'text-brand-secondary' },
  LOAN_SIGNED: { icon: FileSignature, tone: 'text-brand-accent' },
  CHAT_MESSAGE: { icon: MessageSquare, tone: 'text-brand-accent' },
}
