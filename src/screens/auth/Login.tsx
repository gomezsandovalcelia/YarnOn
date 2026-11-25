import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../components/Button'
import { LogoScreen } from '../../components/LogoScreen'
import { TextField } from '../../components/TextField'
import './AuthForm.css'
import { useAuth, useDestination } from '../../data/AuthContext'

export function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { login } = useAuth()
  const destination = useDestination()

  const isComplete = email.trim() !== '' && password !== ''

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!isComplete || busy) return
    setBusy(true); setError('')
    try { await login(email, password); navigate(destination, { replace: true }) }
    catch (e) { setError((e as Error).message) }
    finally { setBusy(false) }
  }

  return (
    <LogoScreen contentTop={263}>
      <h1 className="auth__title text-h1">Inicia Sesión</h1>
      <form className="auth__form" onSubmit={onSubmit}>
        <TextField label="Correo" type="email" required aria-invalid={!!error} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <TextField label="Contraseña" type="password" required aria-invalid={!!error} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="form-error text-body" role="alert">{error}</p>}
        <Button type="submit" size="block" disabled={!isComplete || busy}>
          {busy ? 'Entrando…' : 'Iniciar sesión'}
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
