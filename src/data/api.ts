export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message) }
}

// Cuenta que muestra esta pestaña. El servidor rechaza la petición si la sesión del navegador ya es de otra
let activeUser: string | null = null
export const setActiveUser = (id: string | null) => { activeUser = id }

// Sin recibir nada durante este tiempo (ms) se da por perdida
const BASE_WAIT = 60_000
// Subida más lenta que se espera, en caracteres por ms (unos 10 KB/s)
const SLOW_UPLOAD = 10

/** `quiet`: en segundo plano, no avisa si la sesión ha caducado o ha cambiado. */
export async function api<T>(path: string, options: { method?: string; body?: unknown; quiet?: boolean } = {}): Promise<T> {
  // Un archivo (el vídeo) se envía tal cual, con su tipo; lo demás, como JSON
  const file = options.body instanceof Blob ? options.body : null
  const json = !file && options.body !== undefined ? JSON.stringify(options.body) : undefined
  const body = file ?? json
  const size = file ? file.size : json?.length ?? 0
  // Una petición colgada dejaría la pantalla cargando. Se limita la inactividad, no el total: con una conexión
  // lenta, /state o un patrón pueden tardar minutos. Al subir no se ve el avance, así que el plazo crece con el tamaño
  const controller = new AbortController()
  let stalled = false
  let timer = 0
  const wait = (ms: number) => {
    clearTimeout(timer)
    timer = window.setTimeout(() => { stalled = true; controller.abort() }, ms)
  }
  let response: Response
  let text = ''
  try {
    wait(BASE_WAIT + size / SLOW_UPLOAD)
    response = await fetch(`/api${path}`, {
      method: options.method ?? 'GET', credentials: 'same-origin',
      headers: { 'Content-Type': file ? file.type : 'application/json', 'X-Yarnon-Request': '1', ...(activeUser ? { 'X-Yarnon-User': activeUser } : {}) },
      ...(body !== undefined ? { body } : {}),
      signal: controller.signal,
    })
    const reader = response.body?.getReader()
    const decoder = new TextDecoder()
    while (reader) {
      wait(BASE_WAIT)
      const { done, value } = await reader.read()
      text += decoder.decode(value, { stream: !done })
      if (done) break
    }
  } catch {
    const unsure = body ? ' Comprueba si se ha guardado antes de repetirlo.' : ' Vuelve a intentarlo.'
    throw new ApiError(stalled ? `El servidor tarda demasiado.${unsure}` : 'No se puede conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo.', 0)
  } finally { clearTimeout(timer) }
  let data: any = null
  try { data = JSON.parse(text) } catch { /* sin JSON: se trata abajo */ }
  if (!response.ok) {
    if (response.status === 401 && !options.quiet && !path.startsWith('/auth/')) window.dispatchEvent(new Event('yarnon-session-expired'))
    if (data?.reason === 'ACCOUNT_CHANGED' && !options.quiet) window.dispatchEvent(new Event('yarnon-account-changed'))
    throw new ApiError(data?.error ?? 'El servidor no está disponible. Vuelve a intentarlo.', response.status)
  }
  if (!data) throw new ApiError('El servidor no está disponible. Vuelve a intentarlo.', 0)
  return data as T
}
