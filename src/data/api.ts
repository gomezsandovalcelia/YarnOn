export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message) }
}

export async function api<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method: options.method ?? 'GET', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-Yarnon-Request': '1' },
      ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
    })
  } catch { throw new ApiError('No se puede conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo.', 0) }
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    if (response.status === 401 && !path.startsWith('/auth/')) window.dispatchEvent(new Event('yarnon-session-expired'))
    throw new ApiError(data?.error ?? 'El servidor no está disponible. Vuelve a intentarlo.', response.status)
  }
  if (!data) throw new ApiError('El servidor no está disponible. Vuelve a intentarlo.', 0)
  return data as T
}
