import { useNavigate } from 'react-router-dom'

/** Vuelve a la pantalla anterior. Si se entró por enlace directo no la hay, y va a `fallback` en vez de salir de la app. */
export function useGoBack(fallback = '/app/inicio') {
  const navigate = useNavigate()
  return () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate(fallback, { replace: true })
  }
}
