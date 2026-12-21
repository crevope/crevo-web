/** Textos de la pantalla principal del portal, en un solo sitio para poder
 *  revisarlos juntos y que no se contradigan entre etapas. */
export const dashboardTexts = {
  noLoan: {
    greeting: (name: string) => `Hola, ${name}`,
    subtitle: 'Puedes pedir tu préstamo ahora',
    availableLabel: 'Tienes disponible',
    explainer: 'Elige cuánto necesitas y en cuántas cuotas. Ves el costo total antes de aceptar.',
    cta: 'Pedir mi préstamo',
    pendingRequirements: 'Antes de pedir, completa esto',
    verifyEmail: 'Verifica tu correo',
    verifyIdentity: 'Verifica tu identidad',
    done: 'Listo',
  },
  inProgress: {
    title: '¿Cómo va tu solicitud?',
    // Un paso por estado, en el orden en que ocurren: PENDING, EVALUATING,
    // APPROVED, SIGNED y DISBURSED. «Aceptas la propuesta» y «Firmas el
    // contrato» eran dos pasos para una sola accion — la firma con OTP —, y
    // con el prestamo ya firmado el paso en curso seguia diciendo que
    // faltaba firmarlo.
    stepLabels: [
      'Enviaste tu solicitud',
      'Estamos evaluándola',
      'Firmas el contrato',
      'Preparamos tu transferencia',
      'Recibes tu dinero',
    ] as const,
    waitingTitle: 'No tienes que hacer nada ahora',
    waitingBody: 'Te avisamos por correo y aquí mismo en cuanto haya respuesta.',
    evaluatingHint: 'Suele tomar menos de 10 minutos',
    signCta: 'Revisar y firmar',
    signPrompt: 'Tu préstamo está aprobado. Falta tu firma para recibir el dinero.',
  },
  onTrack: {
    title: 'Tu préstamo',
    nextInstallmentLabel: 'Tu próxima cuota',
    payCta: 'Pagar ahora',
    paidLabel: 'Llevas pagado',
    scheduleCta: 'Ver cronograma completo',
    noEarlyFee: 'Adelantar cuotas no tiene cargo',
    dueIn: (days: number) => {
      if (days === 0) return 'Vence hoy'
      if (days === 1) return 'Vence mañana'
      return `Faltan ${days} días`
    },
  },
  overdue: {
    title: 'Tienes una cuota vencida',
    toCatchUpLabel: 'Para ponerte al día',
    payCta: 'Pagar y ponerme al día',
    helpTitle: '¿No puedes pagar todo hoy?',
    helpBody: 'Escríbenos y vemos tu caso. Es mejor avisar que dejarlo pasar.',
    helpCta: 'Hablar con soporte',
    installmentRow: 'Cuota',
    moraRow: 'Mora',
    collectionRow: 'Gastos de cobranza',
    overdueSince: (days: number) => `Venció hace ${days} ${days === 1 ? 'día' : 'días'}`,
  },
  finished: {
    title: 'Pagaste todo tu préstamo',
    totalPaidLabel: 'Pagaste en total',
    newAvailableLabel: 'Tu nuevo disponible',
    newAvailableBody: 'Puedes pedir de nuevo cuando quieras.',
    cta: 'Pedir otro préstamo',
    certificateCta: 'Descargar mi constancia',
  },
} as const
