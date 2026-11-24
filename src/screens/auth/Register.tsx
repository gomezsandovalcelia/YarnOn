import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../components/Button'
import { LogoScreen } from '../../components/LogoScreen'
import { TextField } from '../../components/TextField'
import './AuthForm.css'

export function Register() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [repeatPassword, setRepeatPassword] = useState('')
  const [error, setError] = useState('')

  const isComplete = [email, password, repeatPassword].every((v) => v.trim() !== '')

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (password !== repeatPassword) { setError('Las contraseñas no coinciden.'); return }
    if (password.length < 8) { setError('Usa al menos 8 caracteres.'); return }
    setError('')
    // Tras registrarse se muestran las pantallas de bienvenida
    if (isComplete) navigate('/app/bienvenida')
  }

  return (
    <LogoScreen contentTop={263}>
      <h1 className="auth__title text-h1">Regístrate</h1>
      <form className="auth__form" onSubmit={onSubmit}>
        <TextField label="Correo" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <TextField label="Contraseña" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <TextField label="Repetir contraseña" type="password" required minLength={8} autoComplete="new-password" value={repeatPassword} onChange={(e) => setRepeatPassword(e.target.value)} />
        {error && <p role="alert">{error}</p>}
        <p className="text-caption">Modo demo: este formulario no crea una cuenta ni guarda tu contraseña.</p>
        <Button type="submit" size="block" disabled={!isComplete}>
          Aceptar
        </Button>
      </form>
      <p className="auth__switch text-boton" style={{ marginTop: 35 }}>
        <span className="auth__switch-text">¿Ya tienes una cuenta?</span>
        <Link className="auth__switch-link" to="/app/login">
          Inicia sesión
        </Link>
      </p>
    </LogoScreen>
  )
}
