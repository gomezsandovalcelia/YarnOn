import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../components/Button'
import { LogoScreen } from '../../components/LogoScreen'
import { TextField } from '../../components/TextField'
import './AuthForm.css'

export function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const isComplete = [email, password].every((v) => v.trim() !== '')

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    // Al iniciar sesión se va directo al inicio (sin pantallas de bienvenida)
    if (isComplete) navigate('/app/inicio')
  }

  return (
    <LogoScreen contentTop={263}>
      <h1 className="auth__title text-h1">Inicia Sesión</h1>
      <form className="auth__form" onSubmit={onSubmit}>
        <TextField label="Correo" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <TextField label="Contraseña" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <p className="text-caption">Modo demo: accedes al perfil de ejemplo; no se comprueban credenciales.</p>
        <Button type="submit" size="block" disabled={!isComplete}>
          Aceptar
        </Button>
      </form>
      <p className="auth__switch text-boton" style={{ marginTop: 57 }}>
        <span className="auth__switch-text">¿No tienes una cuenta?</span>
        <Link className="auth__switch-link" to="/app/registro">
          Regístrate
        </Link>
      </p>
    </LogoScreen>
  )
}
