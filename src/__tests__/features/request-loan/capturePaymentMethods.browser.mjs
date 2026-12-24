import { chromium, expect } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'

const output = 'docs/screenshots/medios-de-pago'
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ headless: true, channel: 'chrome' })
const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } })
const page = await context.newPage()
page.setDefaultTimeout(60000)
page.setDefaultNavigationTimeout(180000)
const errors = []
page.on('pageerror', (error) => errors.push(error.message))
const user = {
  id: 'test-client',
  firstName: 'Cliente',
  lastName: 'Prueba',
  email: 'cliente@example.test',
  role: 'BORROWER',
  emailVerified: true,
  kycStatus: 'APPROVED',
}
const loan = {
  id: 'test-loan-123',
  userId: user.id,
  status: 'ACTIVE',
  amount: 500,
  totalAmount: 630.8,
  installmentAmount: 126.16,
  currency: 'PEN',
  numInstallments: 5,
  createdAt: '2026-12-01',
  updatedAt: '2026-12-22',
}
const balance = {
  loanId: loan.id,
  totalAmount: 630.8,
  totalPaid: 63.08,
  remaining: 567.72,
  isFullyPaid: false,
  currency: 'PEN',
  isOverdue: false,
  moraLevel: 0,
  moraAccrued: 0,
  collectionFeesAccrued: 0,
  daysOverdue: 0,
  amountToCatchUp: 0,
  paidOnTime: true,
  currentInstallment: {
    installmentNumber: 1,
    dueDate: '2026-12-28',
    amount: 126.16,
    paidAmount: 63.08,
    pendingAmount: 63.08,
    isOverdue: false,
  },
}
let accounts = [
  {
    id: 'test-bank',
    bankId: 'BCP',
    accountType: 'BANK',
    holder: 'Empresa de prueba',
    accountNumber: '1234567890',
    cci: '12345678901234567890',
    currency: 'PEN',
  },
  ...['YAPE', 'PLIN'].map((bankId) => ({
    id: bankId,
    bankId,
    accountType: 'WALLET',
    holder: 'Empresa de prueba',
    phone: '999999999',
    currency: 'PEN',
  })),
]
let payments = []
let checkout = null
let multipart = ''
await page.addInitScript((profile) => {
  localStorage.setItem('crevo_user', JSON.stringify(profile))
}, user)
await page.route('**/*', async (route) => {
  const url = new URL(route.request().url())
  if (!url.pathname.includes('/api/')) {
    if (url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') return route.abort()
    return route.continue()
  }
  const path = url.pathname
  let data = []
  if (path.endsWith('/auth/me')) data = user
  else if (path.endsWith('/loans')) data = [loan]
  else if (path.includes('/payments/balance/')) data = balance
  else if (path.includes('/payments/history/')) data = payments
  else if (path.includes('/payments/early-payoff/'))
    return route.fulfill({ status: 404, json: { message: 'Sin oferta de prueba' } })
  else if (path.endsWith('/payments/collection-accounts')) data = accounts
  else if (path.endsWith('/catalogs/banks'))
    data = [{ id: 'BCP', name: 'BCP', fullName: 'Banco de Crédito', cciPrefix: '002' }]
  else if (path.endsWith('/payments/checkout')) {
    checkout = route.request().postDataJSON()
    data = {
      checkoutUrl: 'http://localhost:3101/payments#checkout',
      paymentId: 'test-card',
      orderId: 'test-order',
      gateway: 'culqi',
      amount: 63.08,
    }
  } else if (path.endsWith('/payments/declarations')) {
    multipart = route.request().postDataBuffer().toString()
    expect(route.request().headers()['content-type']).toContain('multipart/form-data; boundary=')
    data = {
      declarationId: 'test-pending',
      status: 'PENDING',
      amount: 63.08,
      operationDate: '2026-12-22',
    }
    payments = [
      {
        id: data.declarationId,
        loanId: loan.id,
        amount: data.amount,
        currency: 'PEN',
        status: data.status,
        origin: 'CLIENT_DECLARED',
        method: 'BANK_TRANSFER',
        paidAt: data.operationDate,
      },
    ]
  } else if (path.includes('/notifications')) data = { notifications: [], unreadCount: 0 }
  await route.fulfill({ json: { success: true, data } })
})
try {
  await page.goto('http://localhost:3101/payments', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('button', { name: 'Transferencia', exact: true })).toBeVisible({
    timeout: 90000,
  })
  await page.getByRole('button', { name: 'Rechazar', exact: true }).click()
  for (const theme of ['light', 'dark']) {
    await page.evaluate((value) => {
      document.documentElement.classList.toggle('dark', value === 'dark')
      document.documentElement.style.colorScheme = value
    }, theme)
    for (const [name, file] of [
      ['Tarjeta', 'tarjeta'],
      ['Transferencia', 'transferencia'],
      ['Yape', 'yape'],
      ['Plin', 'plin'],
    ]) {
      await page.getByRole('button', { name, exact: true }).click()
      if (name === 'Tarjeta')
        await expect(page.getByRole('button', { name: /Pagar S/ })).toBeVisible()
      else await expect(page.getByLabel('Número de operación')).toBeVisible()
      await page.screenshot({ path: `${output}/${file}-${theme}.png`, fullPage: true })
    }
  }
  await page.getByRole('button', { name: 'Tarjeta', exact: true }).click()
  await page.getByRole('button', { name: /Pagar S/ }).click()
  await expect.poll(() => checkout).not.toBeNull()
  expect(checkout).toEqual({
    loanId: loan.id,
    amount: 63.08,
    paymentType: 'regular',
    gateway: 'culqi',
  })
  await page.reload()
  await page.getByRole('button', { name: 'Transferencia', exact: true }).click()
  await page.getByRole('combobox', { name: 'Banco de origen' }).click()
  await page.getByRole('option', { name: 'BCP', exact: true }).click()
  await page.getByLabel('Número de operación').fill('TEST-123')
  await page.getByLabel('Fecha de la operación').fill('2026-12-22')
  await page.getByLabel(/Comprobante/).setInputFiles({
    name: 'prueba.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.4\nPrueba'),
  })
  await page.getByRole('button', { name: 'Enviar comprobante' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'En revisión' })).toBeVisible()
  expect(multipart).toContain('name="sourceBank"\r\n\r\nBCP')
  expect(multipart).toContain('name="amount"\r\n\r\n63.08')
  await page.screenshot({ path: `${output}/en-revision.png`, fullPage: true })
  payments.push({
    ...payments[0],
    id: 'test-rejected',
    status: 'REJECTED',
    method: 'PLIN',
    rejectionReason: 'No se identifica la operación',
  })
  await page.reload()
  await page.getByRole('button', { name: 'Historial', exact: true }).click()
  await expect(page.getByText('No se identifica la operación')).toBeVisible()
  await expect(page.getByText('Transferencia', { exact: true })).toBeVisible()
  await page.screenshot({ path: `${output}/historial.png`, fullPage: true })
  accounts = []
  payments = []
  await page.reload()
  await expect(page.getByRole('button', { name: 'Tarjeta', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Transferencia', exact: true })).toHaveCount(0)
  await page.screenshot({ path: `${output}/sin-cuentas.png`, fullPage: true })
  await writeFile(
    `${output}/resultado.json`,
    JSON.stringify(
      {
        checkout,
        multipartBoundary: true,
        errors,
        note: 'Pantalla real local con respuestas de prueba; sin pagos reales.',
      },
      null,
      2,
    ),
  )
  console.log('Capturas y verificaciones guardadas en', output)
} finally {
  await browser.close()
}
