export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message) }
}

// Cuenta que muestra esta pestaña. El servidor rechaza la petición si la sesión del navegador ya es de otra
let activeUser: string | null = null
export const setActiveUser = (id: string | null) => { activeUser = id }

export async function api<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const body = options.body !== undefined ? JSON.stringify(options.body) : undefined
  // Sin límite, una petición colgada dejaría la pantalla cargando. Con archivos se espera más
  const timeout = body && body.length > 200_000 ? 180_000 : body ? 30_000 : 60_000
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method: options.method ?? 'GET', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-Yarnon-Request': '1', ...(activeUser ? { 'X-Yarnon-User': activeUser } : {}) },
      ...(body !== undefined ? { body } : {}),
      signal: AbortSignal.timeout(timeout),
    })
  } catch (e) {
    if ((e as Error).name === 'TimeoutError') throw new ApiError(body ? 'El servidor tarda demasiado. Comprueba si se ha guardado antes de repetirlo.' : 'El servidor tarda demasiado. Vuelve a intentarlo.', 0)
    throw new ApiError('No se puede conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo.', 0)
  }
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    if (response.status === 401 && !path.startsWith('/auth/')) window.dispatchEvent(new Event('yarnon-session-expired'))
    if (data?.reason === 'ACCOUNT_CHANGED') window.dispatchEvent(new Event('yarnon-account-changed'))
    throw new ApiError(data?.error ?? 'El servidor no está disponible. Vuelve a intentarlo.', response.status)
  }
  if (!data) throw new ApiError('El servidor no está disponible. Vuelve a intentarlo.', 0)
  return data as T
}
