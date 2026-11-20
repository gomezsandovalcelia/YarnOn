import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/Button'
import { LogoScreen } from '../../components/LogoScreen'
import './Intro.css'

export function IsNewQuestion() {
  const navigate = useNavigate()
  return (
    <LogoScreen contentTop={326}>
      <h1 className="intro__title text-h1">¿Eres nuevo/a en el crochet?</h1>
      <div className="intro__actions">
        <Button size="block" onClick={() => navigate('/app/guia')}>
          Sí, soy nuevo/a
        </Button>
        <Button size="block" variant="secondary" onClick={() => navigate('/app/inicio')}>
          No, ya sé hacer crochet
        </Button>
      </div>
    </LogoScreen>
  )
}
