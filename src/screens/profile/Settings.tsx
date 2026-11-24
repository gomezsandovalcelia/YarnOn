import { useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Avatar } from '../../components/Avatar'
import { Button } from '../../components/Button'
import { TextField } from '../../components/TextField'
import { usePosts } from '../../data/PostsContext'
import { tagOptions } from '../../data/demo'
import { useAuth } from '../../data/AuthContext'
import { useDragScroll } from '../../hooks/useDragScroll'
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges'
import { loadImageFile } from '../../utils/image'
import './Settings.css'

export function Settings() {
  const { profile, updateProfile } = usePosts()
  const [draft, setDraft] = useState(profile)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [repeatPassword, setRepeatPassword] = useState('')
  const [accountError, setAccountError] = useState('')
  const [message, setMessage] = useState('')
  const { user, logout, changePassword } = useAuth()
  const navigate = useNavigate()
  const scroll = useRef<HTMLDivElement>(null)
  useDragScroll(scroll)
  const dirty = JSON.stringify(draft) !== JSON.stringify(profile) || loading || !!currentPassword || !!newPassword || !!repeatPassword
  const markSaved = useUnsavedChanges(dirty)
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (busy || loading) return
    const username = `@${draft.username.replace(/^@/, '').trim().toLowerCase()}`
    if (!/^@[a-z0-9_]{3,30}$/.test(username)) {
      setError('El usuario debe tener entre 3 y 30 letras, números o guiones bajos.')
      return
    }
    if (!draft.name?.trim()) { setError('Escribe tu nombre.'); return }
    setBusy(true); setError('')
    try {
      await updateProfile({ ...draft, username, name: draft.name.trim(), bio: draft.bio?.trim() })
      setDraft({ ...draft, username, name: draft.name.trim(), bio: draft.bio?.trim() })
      if (!currentPassword && !newPassword && !repeatPassword) { markSaved(); navigate('/app/perfil') }
      else setMessage('Perfil guardado. Todavía tienes un cambio de contraseña pendiente.')
    } catch (e) { setError((e as Error).message) }
    finally { setBusy(false) }
  }
  return (
    <div className="settings" ref={scroll}>
      <header className="settings__header">
        <button type="button" onClick={() => navigate('/app/perfil')} aria-label="Volver al perfil">←</button>
        <h1 className="text-h2">Ajustes de perfil</h1>
      </header>
      <form className="settings__form" onSubmit={submit}>
        <div className="settings__photo">
          <Avatar user={draft} size={88} />
          <label className="text-boton">Cambiar foto
            <input type="file" accept="image/*" disabled={loading} onChange={async event => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (!file) return
              setError('')
              setLoading(true)
              try {
                if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) throw new Error()
                const avatar = await loadImageFile(file)
                setDraft(value => ({ ...value, avatar }))
              } catch { setError('Elige una imagen válida de hasta 10 MB.') }
              finally { setLoading(false) }
            }} />
          </label>
        </div>
        <TextField label="Nombre" value={draft.name ?? ''} required maxLength={60} autoComplete="name" onChange={event => setDraft({ ...draft, name: event.target.value })} />
        <TextField label="Usuario" value={draft.username} required maxLength={31} autoCapitalize="none" autoComplete="username" onChange={event => setDraft({ ...draft, username: event.target.value })} />
        <label className="settings__field">Biografía
          <textarea maxLength={240} rows={3} value={draft.bio ?? ''} onChange={event => setDraft({ ...draft, bio: event.target.value })} />
        </label>
        <label className="settings__field">Nivel de crochet
          <select value={draft.level ?? ''} onChange={event => setDraft({ ...draft, level: event.target.value })}>
            <option value="">Sin indicar</option>
            {tagOptions.level.map(level => <option key={level}>{level}</option>)}
          </select>
        </label>
        {error && <p role="alert">{error}</p>}
        <Button type="submit" size="block" disabled={loading || busy}>{loading ? 'Preparando foto…' : busy ? 'Guardando…' : 'Guardar cambios'}</Button>
        <Button type="button" variant="secondary" size="block" onClick={() => navigate('/app/perfil')}>Cancelar</Button>
      </form>
      <section className="settings__account">
        <h2 className="text-title">Cuenta y contraseña</h2>
        <p>{user?.email}</p>
        <form className="settings__form" onSubmit={async event => {
          event.preventDefault()
          if (busy) return
          setAccountError(''); setMessage('')
          if (newPassword !== repeatPassword) { setAccountError('Las contraseñas no coinciden.'); return }
          setBusy(true)
          try {
            await changePassword(currentPassword, newPassword)
            setCurrentPassword(''); setNewPassword(''); setRepeatPassword('')
            setMessage('Contraseña actualizada. Se han cerrado las sesiones de los otros dispositivos.')
          } catch (e) { setAccountError((e as Error).message) }
          finally { setBusy(false) }
        }}>
          <TextField label="Contraseña actual" type="password" autoComplete="current-password" required maxLength={128} value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} />
          <TextField label="Nueva contraseña" type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={newPassword} onChange={e => setNewPassword(e.target.value)} />
          <TextField label="Repetir nueva contraseña" type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={repeatPassword} onChange={e => setRepeatPassword(e.target.value)} />
          <Button type="submit" size="block" disabled={busy}>Cambiar contraseña</Button>
        </form>
        {accountError && <p role="alert">{accountError}</p>}
        {message && <p role="status">{message}</p>}
        <Button type="button" size="block" variant="secondary" disabled={busy || loading} onClick={async () => {
          if (dirty && !window.confirm('Tienes cambios sin guardar. ¿Quieres cerrar sesión y descartarlos?')) return
          setBusy(true); setAccountError('')
          try { await logout(); markSaved(); navigate('/app/login', { replace: true }) }
          catch (e) { setAccountError((e as Error).message) }
          finally { setBusy(false) }
        }}>Cerrar sesión</Button>
      </section>
    </div>
  )
}
