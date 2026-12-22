'use client'
import { useState } from 'react'
import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import {
  Star,
  CalendarCheck,
  History,
  TrendingUp,
  Ban,
  Scale,
  Percent,
  Flame,
  Snowflake,
  Handshake,
  PiggyBank,
  Shield,
  Bot,
  PieChart,
  Tag,
  Receipt,
  ListChecks,
  Target,
  Calendar,
  CreditCard,
  Search,
  Calculator,
  FastForward,
  TriangleAlert,
  ShieldCheck,
  UserX,
  Link as LinkIcon,
  Lock,
  Smartphone,
  ChevronRight,
  GraduationCap,
  Zap,
} from 'lucide-react'
import { Button } from '@/shared/ui/button'

// ─── Tipos ────────────────────────────────────────────────────────────────────

type CategoryId = 'historial' | 'deudas' | 'ahorro' | 'presupuesto' | 'credito' | 'fraude'

interface Tip {
  icon: LucideIcon
  title: string
  body: string
  tag?: string
}

interface Category {
  id: CategoryId
  label: string
  icon: LucideIcon
  color: string // Tailwind text color
  bg: string // Tailwind bg color (badge/icon bg)
  border: string
  cardBg: string
  tips: Tip[]
}

// ─── Contenido ────────────────────────────────────────────────────────────────

const CATEGORIES: Category[] = [
  {
    id: 'historial',
    label: 'Historial crediticio',
    icon: Star,
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-100 dark:bg-blue-900/30',
    border: 'border-blue-200 dark:border-blue-700/40',
    cardBg: 'bg-blue-50/60 dark:bg-blue-900/20',
    tips: [
      {
        icon: CalendarCheck,
        title: 'Paga siempre a tiempo',
        body: 'El historial de pagos es el factor más importante de tu score crediticio. Un solo pago atrasado puede reducir tu puntaje hasta 100 puntos y permanecer en tu historial por hasta 5 años.',
        tag: 'Fundamental',
      },
      {
        icon: History,
        title: 'Revisa tu reporte crediticio',
        body: 'Solicita tu reporte en Equifax Perú o Infocorp al menos una vez al año. Detectar errores a tiempo te permite corregirlos antes de que afecten una solicitud de crédito.',
      },
      {
        icon: TrendingUp,
        title: 'Construye historial desde cero',
        body: 'Si no tienes historial, comienza con montos pequeños y págalos puntualmente. Cada préstamo pagado a tiempo suma puntos positivos a tu perfil en las centrales de riesgo.',
      },
      {
        icon: Ban,
        title: 'Evita múltiples consultas simultáneas',
        body: 'Cada vez que solicitas crédito en varias entidades al mismo tiempo, se generan "consultas duras" que reducen temporalmente tu score. Espacía tus solicitudes al menos 3 meses.',
      },
    ],
  },
  {
    id: 'deudas',
    label: 'Gestión de deudas',
    icon: Scale,
    color: 'text-orange-600 dark:text-orange-400',
    bg: 'bg-orange-100 dark:bg-orange-900/30',
    border: 'border-orange-200 dark:border-orange-700/40',
    cardBg: 'bg-orange-50/60 dark:bg-orange-900/20',
    tips: [
      {
        icon: Percent,
        title: 'La regla del 30%',
        body: 'No destines más del 30% de tus ingresos mensuales al pago de deudas. Si superas ese umbral, estás en zona de riesgo de sobreendeudamiento y dificultas tu acceso a nuevos créditos.',
        tag: 'Regla de oro',
      },
      {
        icon: Flame,
        title: 'Método avalancha: elimina la deuda más cara primero',
        body: 'Ordena tus deudas de mayor a menor tasa de interés. Paga el mínimo en todas y destina el excedente a la de mayor tasa. Ahorrarás más en intereses a largo plazo.',
      },
      {
        icon: Snowflake,
        title: 'Método bola de nieve: gana motivación',
        body: 'Paga primero la deuda más pequeña, independientemente de la tasa. Al liquidarla, ese pago lo rediriges a la siguiente. Los logros rápidos mantienen la motivación.',
      },
      {
        icon: Handshake,
        title: 'Negocia antes de entrar en mora',
        body: 'Si prevés dificultades para pagar, contacta a tu acreedor antes de vencer el plazo. Las refinanciaciones o reestructuraciones son más fáciles de obtener antes de entrar en mora.',
      },
    ],
  },
  {
    id: 'ahorro',
    label: 'Hábitos de ahorro',
    icon: PiggyBank,
    color: 'text-green-600 dark:text-green-400',
    bg: 'bg-green-100 dark:bg-green-900/30',
    border: 'border-green-200 dark:border-green-700/40',
    cardBg: 'bg-green-50/60 dark:bg-green-900/20',
    tips: [
      {
        icon: Shield,
        title: 'Fondo de emergencia: tu primera prioridad',
        body: 'Construye un colchón equivalente a 3 a 6 meses de tus gastos fijos antes de invertir o pagar deudas agresivamente. Este fondo te protege de usar crédito caro en emergencias.',
        tag: 'Prioritario',
      },
      {
        icon: Bot,
        title: 'Automatiza tu ahorro',
        body: 'Configura una transferencia automática el día que recibes tu sueldo. Ahorrar "lo que sobra" rara vez funciona; ahorra primero y gasta con lo que queda.',
      },
      {
        icon: PieChart,
        title: 'Regla 50/30/20',
        body: '50% de tus ingresos para necesidades básicas (alquiler, alimentación, servicios), 30% para gastos personales y ocio, y 20% para ahorro e inversión. Ajusta según tu realidad.',
      },
      {
        icon: Tag,
        title: 'Distingue necesidad de deseo',
        body: 'Antes de cada compra no planificada, espera 48 horas. Si aún la quieres y tienes presupuesto para ello, cómprala. Esto elimina las compras impulsivas que erosionan el ahorro.',
      },
    ],
  },
  {
    id: 'presupuesto',
    label: 'Presupuesto personal',
    icon: Receipt,
    color: 'text-purple-600 dark:text-purple-400',
    bg: 'bg-purple-100 dark:bg-purple-900/30',
    border: 'border-purple-200 dark:border-purple-700/40',
    cardBg: 'bg-purple-50/60 dark:bg-purple-900/20',
    tips: [
      {
        icon: ListChecks,
        title: 'Registra todos tus gastos durante 30 días',
        body: 'Solo puedes controlar lo que mides. Durante un mes, anota cada gasto (por pequeño que sea) en una app o cuaderno. Descubrirás patrones de gasto que no conocías.',
        tag: 'Primer paso',
      },
      {
        icon: Target,
        title: 'Fija metas SMART',
        body: 'Un objetivo financiero debe ser Específico, Medible, Alcanzable, Relevante y con un Tiempo definido. "Ahorrar S/ 500 para diciembre" es mejor que "ahorrar más".',
      },
      {
        icon: Receipt,
        title: 'Revisa tus suscripciones',
        body: 'Las suscripciones mensuales de S/ 20, S/ 35 o S/ 50 parecen pequeñas por separado, pero juntas pueden sumar cientos de soles al mes. Revisa cuáles realmente usas.',
      },
      {
        icon: Calendar,
        title: 'Presupuesta los gastos variables con anticipación',
        body: 'Navidad, útiles escolares, renovación de seguros o impuestos son gastos predecibles. Divídelos entre 12 y ahorra esa cantidad cada mes para no golpear tu liquidez.',
      },
    ],
  },
  {
    id: 'credito',
    label: 'Uso inteligente del crédito',
    icon: CreditCard,
    color: 'text-brand-secondary dark:text-brand-secondary',
    bg: 'bg-brand-secondary/10 dark:bg-brand-secondary/10',
    border: 'border-brand-secondary/30 dark:border-brand-secondary/40',
    cardBg: 'bg-brand-secondary/5 dark:bg-brand-secondary/10',
    tips: [
      {
        icon: Search,
        title: 'Compara la TCEA, no solo la TEA',
        body: 'La Tasa de Costo Efectivo Anual (TCEA) incluye todos los cargos: intereses, comisiones e impuestos. Es el indicador real del costo de un crédito. Siempre compara TCEA entre entidades.',
        tag: 'Clave',
      },
      {
        icon: Calculator,
        title: 'Calcula el costo real antes de pedir',
        body: 'Usa el simulador de Crevo para ver el monto total a devolver antes de aceptar. Un préstamo de S/ 500 puede costarte S/ 620 en total. Asegúrate de poder asumir esa diferencia.',
      },
      {
        icon: FastForward,
        title: 'El pago anticipado reduce tus intereses',
        body: 'Si recibes ingresos extra, considera hacer un pago anticipado. Al reducir el saldo pendiente, los intereses futuros se calculan sobre un monto menor.',
      },
      {
        icon: TriangleAlert,
        title: 'El crédito para emergencias, no para caprichos',
        body: 'Un préstamo personal es útil para cubrir necesidades urgentes o imprevistos. Financiar vacaciones o ropa con crédito a alta tasa puede duplicar su costo real.',
      },
    ],
  },
  {
    id: 'fraude',
    label: 'Seguridad y fraudes',
    icon: ShieldCheck,
    color: 'text-red-600 dark:text-red-400',
    bg: 'bg-red-100 dark:bg-red-900/30',
    border: 'border-red-200 dark:border-red-700/40',
    cardBg: 'bg-red-50/60 dark:bg-red-900/20',
    tips: [
      {
        icon: UserX,
        title: 'Nadie legítimo te pedirá tu contraseña',
        body: 'Ni Crevo, ni ningún banco, te pedirá tu contraseña, PIN o código OTP por teléfono, WhatsApp o correo. Si alguien lo hace, es un intento de fraude. Corta la comunicación de inmediato.',
        tag: 'Importante',
      },
      {
        icon: LinkIcon,
        title: 'Verifica siempre la URL antes de ingresar datos',
        body: 'Los sitios de phishing imitan páginas legítimas. Asegúrate de que la URL comience con "https://" y que el dominio sea exactamente el correcto. Guarda en favoritos los sitios financieros que usas.',
      },
      {
        icon: Lock,
        title: 'Usa contraseñas únicas y un gestor de contraseñas',
        body: 'Reutilizar contraseñas es peligroso: si una cuenta es hackeada, todas lo son. Usa un gestor de contraseñas (Bitwarden, 1Password) para generar y almacenar contraseñas únicas.',
      },
      {
        icon: Smartphone,
        title: 'Activa la autenticación en dos pasos',
        body: 'El doble factor de autenticación (2FA) impide el acceso no autorizado incluso si roban tu contraseña. Actívalo en todas tus cuentas financieras y de correo electrónico.',
      },
    ],
  },
]

// ─── Componente ───────────────────────────────────────────────────────────────

export default function LearnPage() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>('historial')

  const category = CATEGORIES.find((c) => c.id === activeCategory)!

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-1">
            <Link href="/dashboard" className="hover:text-[#1A56FF] transition-colors">
              Dashboard
            </Link>
            <ChevronRight className="h-3 w-3" aria-hidden="true" />
            <span className="text-brand-primary dark:text-white">Educación Financiera</span>
          </div>
          <h1 className="text-2xl font-semibold text-brand-primary dark:text-white tracking-tight">
            Educación Financiera
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
            Consejos prácticos para tomar mejores decisiones con tu dinero.
          </p>
        </div>
        <div className="hidden sm:flex w-11 h-11 rounded-lg bg-brand-accent/10 items-center justify-center text-brand-accent">
          <GraduationCap className="h-6 w-6" aria-hidden="true" />
        </div>
      </div>

      {/* Category tabs — horizontal scroll en mobile */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {CATEGORIES.map((cat) => {
          const CatIcon = cat.icon
          return (
            <Button
              variant="control"
              size="content"
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all shrink-0 border ${
                activeCategory === cat.id
                  ? `${cat.bg} ${cat.color} ${cat.border}`
                  : 'bg-white dark:bg-brand-card border-brand-border text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5'
              }`}
            >
              <CatIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {cat.label}
            </Button>
          )
        })}
      </div>

      {/* Tips grid */}
      <div>
        {(() => {
          const CategoryIcon = category.icon
          return (
            <>
              {/* Section header */}
              <div className="flex items-center gap-3 mb-5">
                <div
                  className={`w-10 h-10 rounded-lg ${category.bg} flex items-center justify-center`}
                >
                  <CategoryIcon className={`h-4 w-4 ${category.color}`} aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-brand-primary dark:text-white">
                    {category.label}
                  </h2>
                  <p className="text-xs text-gray-400">{category.tips.length} consejos</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {category.tips.map((tip) => {
                  const TipIcon = tip.icon
                  return (
                    <div
                      key={tip.title}
                      className={`p-5 rounded-lg border ${category.border} ${category.cardBg}`}
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className={`w-10 h-10 rounded-lg ${category.bg} flex items-center justify-center shrink-0 mt-0.5`}
                        >
                          <TipIcon className={`h-4 w-4 ${category.color}`} aria-hidden="true" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                            <h3 className="font-semibold text-brand-primary dark:text-white text-sm">
                              {tip.title}
                            </h3>
                            {tip.tag && (
                              <span
                                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${category.bg} ${category.color}`}
                              >
                                {tip.tag}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                            {tip.body}
                          </p>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )
        })()}
      </div>

      {/* Bottom CTA */}
      <div
        className="rounded-lg p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-white/10"
        style={{ background: 'linear-gradient(135deg, var(--brand-primary) 0%, #1A365D 100%)' }}
      >
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-brand-secondary flex items-center justify-center shrink-0">
            <Zap className="h-6 w-6 text-brand-primary" aria-hidden="true" />
          </div>
          <div>
            <p className="font-semibold text-white text-base">¿Listo para mejorar tu score?</p>
            <p className="text-white/60 text-sm mt-0.5">
              Aplica lo aprendido. Solicita tu préstamo, págalo a tiempo y construye tu historial.
            </p>
          </div>
        </div>
        <Button asChild variant="default" size="default">
          <Link href="/request-loan" className="shrink-0">
            Solicitar préstamo
          </Link>
        </Button>
      </div>
    </div>
  )
}
