import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../components/Button'
import { LogoScreen } from '../../components/LogoScreen'
import { TextField } from '../../components/TextField'
import './AuthForm.css'
import { useAuth } from '../../data/AuthContext'

export function Register() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [repeatPassword, setRepeatPassword] = useState('')
  const [error, setError] = useState('')
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [busy, setBusy] = useState(false)
  const { register } = useAuth()

  const isComplete = [name, username, email, password, repeatPassword].every((v) => v.trim() !== '')

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (password !== repeatPassword) { setError('Las contraseñas no coinciden.'); return }
    if (password.length < 8) { setError('Usa al menos 8 caracteres.'); return }
    setError('')
    if (!isComplete || busy) return
    setBusy(true)
    try { await register({ name, username, email, password }); navigate('/app/bienvenida', { replace: true }) }
    catch (e) { setError((e as Error).message) }
    finally { setBusy(false) }
  }

  return (
    <LogoScreen contentTop={180}>
      <h1 className="auth__title text-h1">Regístrate</h1>
      <form className="auth__form" onSubmit={onSubmit}>
        <TextField label="Nombre" required maxLength={60} autoComplete="name" value={name} onChange={e => setName(e.target.value)} />
        <TextField label="Usuario" required minLength={3} maxLength={31} autoCapitalize="none" autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} />
        <TextField label="Correo" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <TextField label="Contraseña" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <TextField label="Repetir contraseña" type="password" required minLength={8} autoComplete="new-password" value={repeatPassword} onChange={(e) => setRepeatPassword(e.target.value)} />
        {error && <p className="form-error text-body" role="alert">{error}</p>}
        <Button type="submit" size="block" disabled={!isComplete || busy}>
          {busy ? 'Creando cuenta…' : 'Crear cuenta'}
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
