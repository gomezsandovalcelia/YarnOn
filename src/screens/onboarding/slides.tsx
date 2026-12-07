import slide1 from '../../assets/illustrations/bienvenida-1.svg'
import slide2 from '../../assets/illustrations/bienvenida-2.svg'
import slide3 from '../../assets/illustrations/bienvenida-3.svg'

export type Slide = {
  title: string
  description: string
  image: string
  /** Compensa el margen transparente de cada imagen para que todas se vean del mismo tamaño */
  scale: number
}

export const slides: Slide[] = [
  {
    title: 'Encuentra tu próximo proyecto',
    description: 'Descubre ideas, patrones y tutoriales de crochet adaptados a tu nivel.',
    image: slide1,
    scale: 1,
  },
  {
    title: 'Comparte lo que creas',
    description: 'Publica tus proyectos, añade fotos, patrones o vídeos y enseña tu proceso a otras personas.',
    image: slide2,
    scale: 1,
  },
  {
    title: 'Conecta con la comunidad',
    description: 'Guarda ideas, comenta, resuelve dudas y conoce a personas que comparten tu pasión por el crochet.',
    image: slide3,
    scale: 1,
  },
]
