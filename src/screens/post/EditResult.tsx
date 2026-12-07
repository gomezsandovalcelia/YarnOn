import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { YarnLoader } from '../../components/YarnLoader'
import { useAuth } from '../../data/AuthContext'
import { deleteResult, getResult, updateResult, type Result } from '../../data/results'
import { ResultForm } from '../../features/results/ResultForm'

export function EditResult() {
  const { id = '' } = useParams()
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState('')
  const { entries } = useAuth()

  useEffect(() => {
    // Con el formulario ya abierto, volver a entrar no debe recargarlo: se perdería lo escrito
    if (result) return
    let active = true
    setError('')
    getResult(id).then(data => { if (active) setResult(data.result) }, e => { if (active) setError((e as Error).message) })
    return () => { active = false }
  }, [id, entries])

  if (error) return <div className="profile__notice" role="alert">{error} <Link to="/app/perfil">Volver al perfil</Link></div>
  if (!result) return <YarnLoader label="Cargando tu foto…" />

  return (
    <ResultForm
      title="Edita tu foto"
      projectName={result.project.name}
      projectAuthor={result.project.author?.username}
      initial={{ image: result.image, note: result.note }}
      fallback="/app/perfil"
      onSubmit={values => updateResult(id, values)}
      onDelete={() => deleteResult(id)}
    />
  )
}
