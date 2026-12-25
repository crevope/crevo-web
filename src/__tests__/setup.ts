import '@testing-library/jest-dom/vitest'

// jsdom no trae la API de puntero que usan los componentes de base-ui:
// sin esto, un clic en un radio o un popover no cambia nada en las pruebas.
const globals = globalThis as unknown as {
  PointerEvent?: unknown
  MouseEvent: unknown
  HTMLElement: { prototype: Record<string, unknown> }
}
globals.PointerEvent ??= globals.MouseEvent
const proto = globals.HTMLElement.prototype
proto.setPointerCapture ??= () => {}
proto.releasePointerCapture ??= () => {}
proto.hasPointerCapture ??= () => false
proto.scrollIntoView ??= () => {}
