import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'

const phase = process.argv[2] ?? 'after'
const tablet = process.argv.includes('--tablet')
const routes = tablet
  ? ['/', '/sobre-nosotros']
  : [
      '/',
      '/tarifas',
      '/simulador',
      '/sobre-nosotros',
      '/preguntas-frecuentes',
      '/blog',
      '/prestamos-en/lima',
    ]
const output = `test-results/public-visual-${phase}`
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
const results = []
try {
  for (const width of tablet ? [1024, 768] : [1440, 390]) {
    for (const theme of ['light', 'dark']) {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
        colorScheme: theme,
      })
      await context.addInitScript((value) => localStorage.setItem('theme', value), theme)
      for (const route of routes) {
        const page = await context.newPage()
        await page.addInitScript(() => {
          window.visualMetrics = { cls: 0, lcp: 0 }
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries())
              if (!entry.hadRecentInput) window.visualMetrics.cls += entry.value
          }).observe({ type: 'layout-shift', buffered: true })
          new PerformanceObserver((list) => {
            window.visualMetrics.lcp = list.getEntries().at(-1).startTime
          }).observe({ type: 'largest-contentful-paint', buffered: true })
        })
        const response = await page.goto(`http://localhost:3012${route}`, {
          waitUntil: 'domcontentloaded',
          timeout: 180000,
        })
        await page.waitForFunction(
          () =>
            [...document.querySelectorAll('main img')].every(
              (image) => image.complete && image.naturalWidth > 0,
            ),
          null,
          { timeout: 30000 },
        )
        await page.waitForTimeout(1500)
        const metrics = await page.evaluate(() => ({
          ...window.visualMetrics,
          bytes: performance
            .getEntriesByType('resource')
            .reduce((total, entry) => total + entry.transferSize, 0),
          overflow: document.documentElement.scrollWidth > innerWidth,
          images: [...document.querySelectorAll('main img')].map((image) => ({
            loaded: image.complete && image.naturalWidth > 0,
            width: image.clientWidth,
            height: image.clientHeight,
          })),
        }))
        await page.screenshot({
          path: `${output}/${route.replaceAll('/', '-') || 'home'}-${width}-${theme}.png`,
          fullPage: true,
        })
        await page.emulateMedia({ reducedMotion: 'reduce' })
        const motion = await page.evaluate(() =>
          [...document.querySelectorAll('main, main *')].every(
            (element) => getComputedStyle(element).animationName === 'none',
          ),
        )
        results.push({
          route,
          width,
          theme,
          status: response.status(),
          ...metrics,
          reducedMotion: motion,
        })
        console.log(JSON.stringify(results.at(-1)))
        await page.close()
      }
      await context.close()
    }
  }
} finally {
  await browser.close()
  await writeFile(`${output}/metrics.json`, JSON.stringify(results, null, 2))
}
