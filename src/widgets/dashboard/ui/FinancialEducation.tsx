'use client'
import Link from 'next/link'
import { GraduationCap, Lightbulb, LineChart, PiggyBank } from 'lucide-react'

const cardCls = 'bg-white dark:bg-brand-card border border-brand-border rounded-lg'

/** Educacion financiera. Contenido fijo, sin datos del cliente. */
export function FinancialEducation() {
  return (
    <>
      <div className={`${cardCls} p-6`}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-accent/10 flex items-center justify-center text-brand-accent">
              <GraduationCap className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-semibold text-brand-primary dark:text-white">
              Educación Financiera
            </h3>
          </div>
          <Link href="/learn" className="text-sm text-brand-accent font-medium hover:underline">
            Ver más consejos
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              icon: Lightbulb,
              iconBg: 'bg-blue-500',
              cardBg:
                'bg-linear-to-br from-blue-50 to-blue-100/50 dark:from-blue-900/40 dark:to-blue-800/20',
              border: 'border-blue-200 dark:border-blue-700/50',
              title: 'Cómo mejorar tu historial crediticio',
              text: 'Paga tus cuotas a tiempo y mantén un buen comportamiento de pago para acceder a mejores tasas.',
            },
            {
              icon: LineChart,
              iconBg: 'bg-green-500',
              cardBg:
                'bg-linear-to-br from-green-50 to-green-100/50 dark:from-green-900/40 dark:to-green-800/20',
              border: 'border-green-200 dark:border-green-700/50',
              title: 'Gestiona tu endeudamiento',
              text: 'No comprometas más del 30% de tus ingresos en el pago de deudas mensuales.',
            },
            {
              icon: PiggyBank,
              iconBg: 'bg-yellow-500',
              cardBg:
                'bg-linear-to-br from-yellow-50 to-yellow-100/50 dark:from-yellow-900/40 dark:to-yellow-800/20',
              border: 'border-yellow-200 dark:border-yellow-700/50',
              title: 'Ahorra para emergencias',
              text: 'Mantén un fondo de emergencia equivalente a 3-6 meses de tus gastos fijos.',
            },
          ].map((card) => {
            const CardIcon = card.icon
            return (
              <div
                key={card.title}
                className={`p-4 rounded-xl ${card.cardBg} border ${card.border}`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-8 h-8 rounded-lg ${card.iconBg} flex items-center justify-center text-white shrink-0 mt-0.5`}
                  >
                    <CardIcon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-medium text-brand-primary dark:text-white text-sm mb-1.5">
                      {card.title}
                    </h3>
                    <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                      {card.text}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </>
  )
}
