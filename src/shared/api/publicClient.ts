import axios from 'axios'
import { env } from '@/shared/config/env'
import { rateLimitMessage } from './rateLimit'

/**
 * El cliente de lo que cualquiera puede ver sin cuenta.
 *
 * `apiClient` lleva la sesión encima: ante un 401 intenta refrescar y, si el
 * refresco falla, borra la sesión y manda el navegador a /login. Eso está
 * bien dentro del portal y es inaceptable en la portada: un visitante con la
 * cookie caducada —alguien que vuelve semanas después— acabaría expulsado al
 * login desde la página de inicio sin haber pedido entrar a ningún sitio.
 *
 * Este cliente no manda cookies ni interceptores: para el backend es un
 * anónimo, que es justo lo que el simulador público necesita. La ruta
 * `/loans/simulate` usa `optionalAuthMiddleware`, asi que responde igual sin
 * sesión; lo único que se pierde es la personalización por tier, que en la
 * portada no debe aplicarse de todos modos.
 */
export const publicApiClient = axios.create({
  baseURL: env.apiUrl,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: false,
})

// Sin sesion que refrescar, pero el 429 si se traduce: es el unico error que
// el visitante puede resolver por si mismo, esperando.
publicApiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 429) {
      return Promise.reject(new Error(rateLimitMessage(error)))
    }
    return Promise.reject(error)
  },
)
