/** Extrae solo ids de vídeo de dominios de YouTube conocidos; nunca carga la URL recibida. */
export function youtubeId(value) {
  try {
    const url = new URL(value.trim())
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port) return null
    const parts = url.pathname.split('/').filter(Boolean)
    let id
    if (url.hostname === 'youtu.be' && parts.length === 1) id = parts[0]
    else if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com'].includes(url.hostname)) {
      if (url.pathname === '/watch') id = url.searchParams.get('v')
      else if (['shorts', 'live', 'embed'].includes(parts[0]) && parts.length === 2) id = parts[1]
    }
    return typeof id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null
  } catch { return null }
}
