import { useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import './NotFound.css'

/** Dirección que no existe. */
export function NotFound() {
  const navigate = useNavigate()
  return (
    <main className="not-found">
      <h1 className="text-h1">No encontramos esta página</h1>
      <p className="text-body">Puede que la dirección esté mal escrita o que ya no exista.</p>
      <Button onClick={() => navigate('/app/inicio', { replace: true })}>Ir a Inicio</Button>
    </main>
  )
}

/** Error inesperado al mostrar una pantalla: se vuelve a cargar la app desde cero. */
export function ErrorScreen() {
  return (
    <main className="not-found" role="alert">
      <h1 className="text-h1">Algo se ha enredado</h1>
      <p className="text-body">No hemos podido mostrar esta pantalla. Vuelve a intentarlo.</p>
      <Button onClick={() => window.location.reload()}>Reintentar</Button>
      <Button variant="secondary" onClick={() => window.location.assign('/app/inicio')}>Ir a Inicio</Button>
    </main>
  )
}
