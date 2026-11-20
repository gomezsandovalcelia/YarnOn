import { useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'

export function ComingSoon() {
  const navigate = useNavigate()
  return (
    <div style={{ height: '100%', display: 'grid', placeContent: 'center', gap: 24, textAlign: 'center', padding: 32 }}>
      <h1 className="text-h1" style={{ margin: 0 }}>Próximamente</h1>
      <p className="text-title" style={{ margin: 0, color: 'var(--morado-oscuro)' }}>
        Aquí irá la siguiente pantalla del diseño.
      </p>
      <Button onClick={() => navigate(-1)}>Volver</Button>
    </div>
  )
}
