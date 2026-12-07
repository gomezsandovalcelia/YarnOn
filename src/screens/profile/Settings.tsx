import { useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Avatar } from '../../components/Avatar'
import { Button } from '../../components/Button'
import { CheckField } from '../../components/CheckField'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { ScreenHeader } from '../../components/ScreenHeader'
import { SelectField } from '../../components/SelectField'
import { TextAreaField } from '../../components/TextAreaField'
import { TextField } from '../../components/TextField'
import { usePosts } from '../../data/PostsContext'
import { tagOptions } from '../../data/demo'
import { useAuth } from '../../data/AuthContext'
import { UnsavedChangesDialog } from '../../components/UnsavedChangesDialog'
import { useDragScroll } from '../../hooks/useDragScroll'
import { useGoBack } from '../../hooks/useGoBack'
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges'
import { loadImageFile } from '../../utils/image'
import './Settings.css'

export function Settings() {
  const { profile, updateProfile } = usePosts()
  const [draft, setDraft] = useState(profile)
  // Con qué se compara: no debe cambiar si el perfil se actualiza desde otro dispositivo
  const [base, setBase] = useState(profile)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [repeatPassword, setRepeatPassword] = useState('')
  const [accountError, setAccountError] = useState('')
  const [confirmingLogout, setConfirmingLogout] = useState(false)
  const [message, setMessage] = useState('')
  const { user, logout, changePassword } = useAuth()
  const navigate = useNavigate()
  const goBack = useGoBack('/app/perfil')
  const scroll = useRef<HTMLDivElement>(null)
  const photoInput = useRef<HTMLInputElement>(null)
  useDragScroll(scroll)
  const dirty = JSON.stringify(draft) !== JSON.stringify(base) || loading || !!currentPassword || !!newPassword || !!repeatPassword
  const { markSaved, leaving } = useUnsavedChanges(dirty, busy)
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
      const next = { username, name: draft.name.trim(), bio: draft.bio?.trim() ?? '', level: draft.level ?? '', avatar: draft.avatar, acceptsQuestions: draft.acceptsQuestions ?? true }
      const changes = Object.fromEntries(Object.entries(next).filter(([key, value]) => value !== (base[key as keyof typeof next] ?? '')))
      if (Object.keys(changes).length > 0) {
        const saved = await updateProfile(changes)
        setBase(saved); setDraft(saved)
      }
      if (!currentPassword && !newPassword && !repeatPassword) { markSaved(); goBack() }
      else setMessage('Perfil guardado. Todavía tienes un cambio de contraseña pendiente.')
    } catch (e) { setError((e as Error).message) }
    finally { setBusy(false) }
  }
  const closeSession = async () => {
    setBusy(true); setAccountError('')
    try { await logout(); markSaved(); navigate('/app/login', { replace: true }) }
    finally { setBusy(false) }
  }
  return (
    <div className="settings" ref={scroll}>
      <ScreenHeader title="Ajustes de perfil" backLabel="Volver al perfil" onBack={goBack} />
      <form className="settings__form" onSubmit={submit}>
        <div className="settings__photo">
          <Avatar user={draft} size={96} />
          <div className="settings__photo-actions">
            <Button type="button" variant="ghost" size="block" className="settings__photo-btn" disabled={loading} onClick={() => photoInput.current?.click()}>{loading ? 'Preparando…' : 'Cambiar foto'}</Button>
            <span className="settings__hint text-caption">Imagen de hasta 10 MB</span>
            <input ref={photoInput} type="file" accept="image/*" disabled={loading} hidden onChange={async event => {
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
          </div>
        </div>
        <TextField label="Nombre" value={draft.name ?? ''} required maxLength={60} autoComplete="name" onChange={event => setDraft({ ...draft, name: event.target.value })} />
        <TextField label="Usuario" value={draft.username} required maxLength={31} autoCapitalize="none" autoComplete="username" onChange={event => setDraft({ ...draft, username: event.target.value })} />
        <TextAreaField label="Biografía" placeholder="Cuéntanos qué te gusta tejer…" maxLength={240} value={draft.bio ?? ''} onChange={event => setDraft({ ...draft, bio: event.target.value })} />
        <SelectField label="Nivel de crochet" value={draft.level ?? ''} onChange={event => setDraft({ ...draft, level: event.target.value })}>
          <option value="">Sin indicar</option>
          {tagOptions.level.map(level => <option key={level}>{level}</option>)}
        </SelectField>
        <CheckField
          label="Acepto dudas en mis proyectos"
          hint="Si la desactivas, nadie podrá preguntar ni responder en ellos. Las dudas que ya haya se podrán leer."
          checked={draft.acceptsQuestions ?? true}
          onChange={event => setDraft({ ...draft, acceptsQuestions: event.target.checked })}
        />
        {error && <p className="settings__notice" role="alert">{error}</p>}
        <Button type="submit" size="block" disabled={loading || busy}>{loading ? 'Preparando foto…' : busy ? 'Guardando…' : 'Guardar cambios'}</Button>
      </form>
      <section className="settings__account">
        <h2 className="settings__subtitle text-title">Cuenta y contraseña</h2>
        <p className="settings__email text-body">{user?.email}</p>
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
          <Button type="submit" variant="secondary" size="block" disabled={busy}>Cambiar contraseña</Button>
        </form>
        {accountError && <p className="settings__notice" role="alert">{accountError}</p>}
        {message && <p className="settings__notice" role="status">{message}</p>}
        <Button type="button" size="block" variant="ghost" className="settings__logout" disabled={busy || loading} onClick={() => {
          if (dirty) setConfirmingLogout(true)
          else closeSession().catch(e => setAccountError((e as Error).message))
        }}>Cerrar sesión</Button>
      </section>
      <UnsavedChangesDialog leaving={leaving} />
      {confirmingLogout && (
        <ConfirmDialog
          title="¿Cerrar sesión sin guardar?"
          text="Tienes cambios sin guardar. Si cierras sesión ahora, se perderán."
          cancelLabel="Seguir editando"
          confirmLabel="Cerrar sesión"
          busyLabel="Cerrando…"
          onConfirm={closeSession}
          onClose={() => setConfirmingLogout(false)}
        />
      )}
    </div>
  )
}
