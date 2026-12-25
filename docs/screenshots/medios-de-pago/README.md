# Medios de pago — Fase C

Capturas reales de `/payments` en Chrome, con el servidor local de este repositorio.
Las respuestas de API se interceptan en el navegador con datos de prueba del contrato:
los titulares, cuentas, teléfonos y préstamos de estas imágenes son ficticios.
No se registró ningún pago real ni se alteró el backend.

El puerto 3001 estaba ocupado por otro worktree; este servidor se levantó en 3101 con
`ALLOW_BUILD_WITHOUT_TARIFF=1 ALLOW_BUILD_WITHOUT_SENTRY=1 yarn dev --port 3101`.

| Medio         | Claro                              | Oscuro                            |
| ------------- | ---------------------------------- | --------------------------------- |
| Tarjeta       | [Captura](tarjeta-light.png)       | [Captura](tarjeta-dark.png)       |
| Transferencia | [Captura](transferencia-light.png) | [Captura](transferencia-dark.png) |
| Yape          | [Captura](yape-light.png)          | [Captura](yape-dark.png)          |
| Plin          | [Captura](plin-light.png)          | [Captura](plin-dark.png)          |

También se capturaron [Plin en móvil](plin-mobile.png), [En revisión](en-revision.png),
[historial con rechazo y motivo](historial.png) y [tarjeta sin cuentas](sin-cuentas.png).

El guion `src/__tests__/features/request-loan/capturePaymentMethods.browser.mjs`
permite reproducir las capturas con el servidor en marcha:

```sh
node src/__tests__/features/request-loan/capturePaymentMethods.browser.mjs
```

Comprueba que Tarjeta conserva el checkout regular de Culqi con el pendiente de S/ 63,08
(cuota de S/ 126,16 con un abono de S/ 63,08), que la declaración se envía como multipart
con banco de origen y comprobante, y que se muestran la revisión, el rechazo y su motivo.
`resultado.json` contiene el resultado de esa ejecución. La integración contra el backend
real y la revisión de tesorería corresponden a las fases A y B.
