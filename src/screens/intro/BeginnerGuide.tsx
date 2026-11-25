import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/Button'
import { LogoScreen } from '../../components/LogoScreen'
import { useGoBack } from '../../hooks/useGoBack'
import './Intro.css'

/** fromProfile: abierta desde el perfil, "Continuar" vuelve atrás en vez de ir al inicio */
export function BeginnerGuide({ fromProfile = false }: { fromProfile?: boolean }) {
  const navigate = useNavigate()
  const goBack = useGoBack('/app/perfil')
  return (
    <LogoScreen contentTop={210}>
      <section className="guide">
        <header className="guide__header">
          <h1 className="text-h1">Aquí tienes una guía para principiantes</h1>
          <p className="text-caption">Puedes volver a consultarla desde tu perfil</p>
        </header>
        <div className="guide__body text-body">
          <p>
            Aprender crochet <strong>desde cero</strong> requiere dominar tres puntos fundamentales:{' '}
            <strong>el nudo de inicio</strong> (corredizo o en e), <strong>la cadeneta</strong> (base de
            tejido) y <strong>los puntos básicos</strong> (bajo, medio y alto).
          </p>
          <p>
            Para comenzar se recomienda usar agujas de{' '}
            <strong>4mm o 5mm con lana gruesa de color claro</strong>, lo que facilita la visibilidad de
            los puntos y el manejo de la tensión.
          </p>
          <p>Consulta este vídeo para practicar antes de empezar con un proyecto:</p>
        </div>
      </section>
      <Button size="block" className="guide__continue" onClick={() => (fromProfile ? goBack() : navigate('/app/inicio'))}>
        Continuar
      </Button>
      <Button size="block" variant="ghost" className="guide__patterns" onClick={() => navigate('/app/patrones')}>
        Cómo leer patrones
      </Button>
    </LogoScreen>
  )
}
