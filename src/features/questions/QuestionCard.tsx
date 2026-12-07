import { Link } from 'react-router-dom'
import { Avatar } from '../../components/Avatar'
import { DateLabel } from '../../components/DateLabel'
import { StatusTag } from '../../components/StatusTag'
import { UserLink } from '../../components/UserLink'
import type { Question } from '../../data/questions'
import './QuestionCard.css'

/** «Sin responder», «2 respuestas», «Resuelta, 1 respuesta» */
export function questionStatus({ resolved, answers }: Pick<Question, 'resolved' | 'answers'>) {
  const count = answers === 1 ? '1 respuesta' : `${answers} respuestas`
  if (resolved) return answers ? `Resuelta, ${count}` : 'Resuelta'
  return answers ? count : 'Sin responder'
}

type QuestionCardProps = {
  question: Question
  /** Fuera del proyecto: dice de cuál es */
  showProject?: boolean
}

/** Resumen de una duda en una lista. Toda la tarjeta lleva a ella. */
export function QuestionCard({ question: q, showProject = false }: QuestionCardProps) {
  return (
    <article className="question-card">
      <div className="question-card__meta">
        <UserLink user={q.author} className="question-card__author text-caption">
          <Avatar user={q.author} size={24} />
          <span className="question-card__name">{q.author.username}</span>
        </UserLink>
        <DateLabel value={q.createdAt} />
      </div>
      <Link className="question-card__text text-body" to={`/app/duda/${q.id}`}>{q.text}</Link>
      {showProject && <p className="question-card__project text-caption">Sobre «{q.project.name}»</p>}
      <p className="question-card__status text-caption">
        {q.unread && <StatusTag>{q.answers ? 'Respuesta nueva' : 'Duda nueva'}</StatusTag>}
        {questionStatus(q)}
      </p>
    </article>
  )
}
