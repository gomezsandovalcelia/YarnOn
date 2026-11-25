import { Button } from '../components/Button'
import { useGoBack } from '../hooks/useGoBack'

export function ComingSoon() {
  const goBack = useGoBack()
  return (
    <div style={{ height: '100%', display: 'grid', placeContent: 'center', gap: 24, textAlign: 'center', padding: 32 }}>
      <h1 className="text-h1" style={{ margin: 0, color: 'var(--titulo)' }}>Próximamente</h1>
      <p className="text-body" style={{ margin: 0, color: 'var(--primario)' }}>
        Aquí irá la siguiente pantalla del diseño.
      </p>
      <Button onClick={goBack}>Volver</Button>
    </div>
  )
}
