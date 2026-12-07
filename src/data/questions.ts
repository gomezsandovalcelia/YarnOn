import { useEffect, useState } from 'react'
import type { User } from './demo'
import { api } from './api'
import { useAuth } from './AuthContext'
import { usePages } from './usePages'

/** Duda sobre un proyecto. La lee y la responde cualquiera */
export type Question = {
  id: string
  text: string
  /** Enlace a un vídeo de YouTube, o vacío */
  youtubeUrl: string
  /** Copia del paso del patrón por el que se pregunta, tal como estaba */
  step: { section: string; number: number; text: string } | null
  resolved: boolean
  /** Número de respuestas */
  answers: number
  createdAt: string
  activityAt: string
  author: User
  /** Hay algo que no has visto (solo en tus dudas y en las de tus proyectos) */
  unread: boolean
  project: { id: string; name: string; author: User }
}
export type Answer = { id: string; text: string; youtubeUrl: string; createdAt: string; author: User }
/** Paso elegido: su posición y su texto, para que el servidor compruebe que no ha cambiado */
export type QuestionStep = { section: number; step: number; text: string }

/** Dudas de un proyecto (`/posts/:id/questions`) o de la cuenta (`/account/questions?box=…`), por páginas. */
export function useQuestions(path: string) {
  const { items, extra, ...page } = usePages<Question, { total: number; accepts: boolean }>(path, 'questions')
  return { ...page, ...extra, questions: items }
}

type News = { received: number; asked: number }

/** Dudas con novedades, al abrir la pantalla. Es un aviso: si falla, no se muestra */
export function useQuestionNews() {
  const [news, setNews] = useState<News>({ received: 0, asked: 0 })
  const { entries } = useAuth()
  useEffect(() => {
    let active = true
    api<News>('/account/questions/news').then(data => { if (active) setNews(data) }, () => {})
    return () => { active = false }
  }, [entries])
  return news
}

type Thread = { question: Question; answers: Answer[]; accepts: boolean }
export const getQuestion = (id: string) => api<Thread>(`/questions/${id}`)
export const createQuestion = (postId: string, data: { text: string; youtubeUrl: string; step: QuestionStep | null }) => api<{ question: Question }>(`/posts/${postId}/questions`, { method: 'POST', body: data })
export const deleteQuestion = (id: string) => api(`/questions/${id}`, { method: 'DELETE', body: {} })
export const setQuestionResolved = (id: string, resolved: boolean) => api(`/questions/${id}/resolved`, { method: 'PUT', body: { resolved } })
export const markQuestionSeen = ({ id, activityAt }: Question) => api(`/questions/${id}/seen`, { method: 'PUT', body: { until: activityAt } })
export const createAnswer = (questionId: string, data: { text: string; youtubeUrl: string }) => api<{ answer: Answer }>(`/questions/${questionId}/answers`, { method: 'POST', body: data })
export const deleteAnswer = (id: string) => api(`/answers/${id}`, { method: 'DELETE', body: {} })
