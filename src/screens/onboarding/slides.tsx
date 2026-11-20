import type { ReactNode } from 'react'
import slide1 from '../../assets/onboarding/slide-1.png'
import slide2 from '../../assets/onboarding/slide-2.png'
import slide3 from '../../assets/onboarding/slide-3.png'

/** Caja en coordenadas del frame de Figma (402 px de ancho). */
type Box = { top: number; left: number; width: number; height: number }

export type Slide = {
  title: string
  description: ReactNode
  image: string
  illustration: Box
  glow: Box & { opacity: number }
}

export const slides: Slide[] = [
  {
    title: 'Encuentra tu próximo proyecto',
    description: (
      <>
        Descubre <strong>ideas, patrones y tutoriales</strong> de crochet adaptados a tu nivel.
      </>
    ),
    image: slide1,
    illustration: { top: 342, left: 65, width: 275, height: 344 },
    glow: { top: 227, left: -14, width: 453, height: 566, opacity: 0.6 },
  },
  {
    title: 'Comparte lo que creas',
    description: (
      <>
        Publica tus proyectos, añade fotos, patrones o vídeos y{' '}
        <strong>enseña tu proceso a otras personas</strong>.
      </>
    ),
    image: slide2,
    illustration: { top: 300, left: 16, width: 370, height: 463 },
    glow: { top: 208, left: -48, width: 492, height: 615, opacity: 1 },
  },
  {
    title: 'Conecta con la comunidad',
    description: (
      <>
        <strong>Da me gusta, comenta, resuelve dudas y conoce a personas</strong> que comparten tu
        pasión por el crochet.
      </>
    ),
    image: slide3,
    illustration: { top: 302, left: 7, width: 385, height: 481 },
    glow: { top: 181, left: -65, width: 548, height: 685, opacity: 1 },
  },
]
