// Datos locales de la demo (no hay backend)
import maria from '../assets/avatars/maria.png'
import maria2 from '../assets/avatars/maria-2.png'
import post2Author from '../assets/avatars/post2-author.png'
import post3Author from '../assets/avatars/post3-author.png'
import flowers from '../assets/avatars/flowers.png'
import unPrincipiante from '../assets/avatars/un-principiante.png'
import loveCrochet from '../assets/avatars/love-crochet.png'
import bolsoTricolor from '../assets/posts/bolso-tricolor.jpg'
import miniBolsa from '../assets/posts/mini-bolsa.jpg'
import topMariposa from '../assets/posts/top-mariposa.jpg'
import grannySquares from '../assets/videos/granny-squares.png'
import toteBag from '../assets/videos/tote-bag.png'
import crochetForLiving from '../assets/avatars/crochet-for-living.png'
import bolsoGranny from '../assets/posts/mine/bolso-granny.jpg'
import grannyFresas from '../assets/posts/mine/granny-fresas.jpg'
import grannyLazos from '../assets/posts/mine/granny-lazos.jpg'
import fundaSwitch from '../assets/posts/mine/funda-switch.jpg'
import topRosas from '../assets/posts/explore/top-rosas.jpg'
import mantaConejitos from '../assets/posts/explore/manta-conejitos.jpg'
import bolsoAbejas from '../assets/posts/explore/bolso-abejas.jpg'
import bolsoGrannyTote from '../assets/posts/explore/bolso-granny-tote.jpg'
import bolsosFresa from '../assets/posts/explore/bolsos-fresa.jpg'

/** Etiquetas disponibles (UI Kit → Badges) */
export const tagOptions = {
  level: ['Principiante', 'Intermedio', 'Avanzado'],
  material: ['Algodón', 'Lana', 'Acrílico', 'Lino', 'Alpaca', 'Elástico'],
  thickness: ['Super fino', 'Fino', 'Medio', 'Grueso', 'Gigante'],
  needle: ['2.00 - 2.50mm', '3.00 - 3.50mm', '4.00 - 5.00mm', '5.50 - 6.50mm', '7.00mm - más'],
} as const

export type User = { id?: string; username: string; avatar: string; name?: string; bio?: string; level?: string }

export type Comment = {
  id: string
  author: User
  text: string
  /** Si es una respuesta, se muestra con sangría */
  isReply?: boolean
}

export type Attachment = { id?: string; name: string; size: number; mime: string; data?: string }

/** Patrón escrito de los proyectos básicos de YarnOn (scripts/base-projects.mjs) */
export type Pattern = { size: string; materials: string[]; sections: { title: string; steps: string[] }[] }

export type Post = {
  pattern?: Pattern
  youtubeUrl?: string
  attachments?: Attachment[]
  id: string
  createdAt?: string
  /** Título que aparece en el feed */
  title: string
  /** Nombre del proyecto en la cabecera de la publicación */
  name: string
  author: User
  image: string
  /** object-position de la foto para reproducir el encuadre de Figma */
  imagePosition?: string
  /** Encuadre de la miniatura en el perfil */
  cardPosition?: string
  description: string
  level: string
  material: string
  needle: string
  /** Grosor del hilo (opcional) */
  thickness?: string
  /** Vídeo relacionado (las publicaciones nuevas no tienen) */
  video?: { thumbnail: string; url?: string }
  files: string[]
  comments: Comment[]
}

export const users = {
  maria: { username: '@maria_tejedora', avatar: maria },
  lucia: { username: '@lucia_hilos', avatar: post2Author },
  crochetLover: { username: '@crochet_lover', avatar: post3Author },
  flowers: { username: '@flowers_crochet', avatar: flowers },
  principiante: { username: '@un_principiante', avatar: unPrincipiante },
  loveCrochet: { username: '@love_crochet_123', avatar: loveCrochet },
} satisfies Record<string, User>

/** Perfil único con el que se usa la demo */
export const currentUser: User = { id: 'demo-owner', username: '@crochet_for_living', avatar: crochetForLiving, name: 'Crochet for living', bio: '', level: '' }

const designComments: Comment[] = [
  { id: 'c1', author: users.flowers, text: 'Hola! Cómo has hecho el borde?' },
  { id: 'c2', author: { ...users.maria, avatar: maria2 }, text: 'En el final del video se...', isReply: true },
  { id: 'c3', author: users.principiante, text: '¡Me encanta!' },
  { id: 'c4', author: users.loveCrochet, text: 'Lo he hecho y ha quedado genial!' },
]

/** Publicaciones del perfil de la demo (en el orden de la cuadrícula) */
export const myPosts: Post[] = [
  {
    id: 'granny-fresas',
    title: 'Granny square fresas',
    name: 'Granny square fresas',
    author: currentUser,
    image: grannyFresas,
    imagePosition: '50% 20%',
    cardPosition: '50% 12%',
    description: 'Mi granny square de fresas 🍓 Perfecto para mantas, cojines o bolsos.',
    level: 'Principiante',
    material: 'Algodón',
    needle: '3.00 - 3.50mm',
    video: { thumbnail: grannySquares },
    files: ['patron_granny_fresas.pdf'],
    comments: [{ id: 'c1', author: users.loveCrochet, text: '¡Qué fresitas tan monas!' }],
  },
  {
    id: 'granny-ribbon',
    title: 'Granny square ribbon 🎀',
    name: 'Granny square ribbon',
    author: currentUser,
    image: grannyLazos,
    description: 'Granny squares con lazos en relieve. ¡Me han quedado preciosos!',
    level: 'Intermedio',
    material: 'Algodón',
    needle: '3.00 - 3.50mm',
    video: { thumbnail: grannySquares },
    files: ['patron_lazos.pdf'],
    comments: [],
  },
  {
    id: 'bolso-con-tricolor',
    title: 'Bolso con tricolor :)',
    name: 'Bolso con tricolor :)',
    author: currentUser,
    image: bolsoGranny,
    description:
      'Nuevo proyecto <3 Este bolso tres colores es super fácil de hacer y además puedes hacerlo de 1, 2, 3.. todos los colores que quieras!',
    level: 'Principiante',
    material: 'Lana',
    needle: '4.00 - 5.00mm',
    video: { thumbnail: toteBag },
    files: ['patron_bolso.pdf', 'patron_guiado.pdf'],
    comments: designComments,
  },
  {
    id: 'funda-switch',
    title: 'Funda switch 🍓',
    name: 'Funda switch 🍓',
    author: currentUser,
    image: fundaSwitch,
    description: 'Funda para la Switch con fresas, acolchada para que no se raye.',
    level: 'Intermedio',
    material: 'Acrílico',
    needle: '3.00 - 3.50mm',
    video: { thumbnail: toteBag },
    files: ['patron_funda.pdf'],
    comments: [],
  },
  {
    id: 'cuadrado-basico',
    title: 'Cuadrado básico',
    name: 'Cuadrado básico',
    author: currentUser,
    image: grannySquares,
    description: 'El cuadrado básico con el que empezar cualquier manta. ¡Ideal para practicar!',
    level: 'Principiante',
    material: 'Lana',
    needle: '4.00 - 5.00mm',
    video: { thumbnail: grannySquares },
    files: ['patron_cuadrado.pdf'],
    comments: [],
  },
  {
    id: 'top-mariposa-mio',
    title: 'Top mariposa!',
    name: 'Top mariposa!',
    author: currentUser,
    image: topMariposa,
    imagePosition: '50% 32%',
    description: 'Mi versión del top mariposa para este verano 🦋',
    level: 'Avanzado',
    material: 'Algodón',
    needle: '3.00 - 3.50mm',
    video: { thumbnail: toteBag },
    files: ['patron_top.pdf'],
    comments: [],
  },
]

export const posts: Post[] = [
  {
    id: 'bolso-tricolor',
    title: 'Bolso tricolor !! <3',
    name: 'Bolso tres colores',
    author: users.maria,
    image: bolsoTricolor,
    description: 'Hola !! 💛 Vengo con un nuevo bolso tricolor súper fácil de hacer :)',
    level: 'Principiante',
    material: 'Algodón',
    needle: '2.00 - 2.50mm',
    video: { thumbnail: grannySquares },
    files: ['patron_bolso.pdf', 'patron_guiado.pdf'],
    comments: [
      { id: 'c1', author: users.flowers, text: 'Hola! Cómo has hecho el borde?' },
      { id: 'c2', author: { ...users.maria, avatar: maria2 }, text: 'En el final del video se...', isReply: true },
      { id: 'c3', author: users.principiante, text: '¡Me encanta!' },
      { id: 'c4', author: users.loveCrochet, text: 'Lo he hecho y ha quedado genial!' },
    ],
  },
  {
    id: 'mini-bolsa-floral',
    title: 'Mini bolsa floral ✨',
    name: 'Mini bolsa floral',
    author: users.lucia,
    image: miniBolsa,
    imagePosition: '50% 100%',
    description: 'Buenas :) Os traigo esta bolsita super fácil de hacer',
    level: 'Intermedio',
    material: 'Acrílico',
    needle: '2.00 - 2.50mm',
    video: { thumbnail: toteBag },
    files: ['patron_mini_bolsa.pdf'],
    comments: [
      { id: 'c1', author: users.loveCrochet, text: '¡Qué colores tan bonitos!' },
      { id: 'c2', author: users.principiante, text: '¿Sirve para principiantes?' },
    ],
  },
  {
    id: 'top-mariposa',
    title: 'Top mariposa nuevo',
    name: 'Top mariposa',
    author: users.crochetLover,
    image: topMariposa,
    imagePosition: '50% 32%',
    description: 'Os traigo un top para verano en forma de mariposa!',
    level: 'Avanzado',
    material: 'Algodón',
    needle: '3.00 - 3.50mm',
    video: { thumbnail: toteBag },
    files: ['patron_top_mariposa.pdf'],
    comments: [{ id: 'c1', author: users.flowers, text: 'Perfecto para este verano 🦋' }],
  },
]

/** Publicaciones de la comunidad que no salen en el inicio pero se encuentran con el buscador */
export const explorePosts: Post[] = [
  {
    id: 'bolso-tres-colores',
    title: 'Bolso tres colores',
    name: 'Bolso tres colores',
    author: users.crochetLover,
    image: bolsoGrannyTote,
    imagePosition: '50% 65%',
    description:
      'Nuevo proyecto <3 Este bolso tres colores es super fácil de hacer y además puedes hacerlo de 1, 2, 3.. todos los colores que quieras!',
    level: 'Principiante',
    material: 'Lana',
    needle: '4.00 - 5.00mm',
    video: { thumbnail: toteBag },
    files: ['patron_bolso.pdf', 'patron_guiado.pdf'],
    comments: designComments,
  },
  {
    id: 'bolso-nuevo-tricolor',
    title: 'Bolso nuevo tricolor',
    name: 'Bolso nuevo tricolor',
    author: users.lucia,
    image: bolsosFresa,
    description: 'Dos bolsitos tricolor a juego, uno con fresas 🍓 ¡Ideales para regalar!',
    level: 'Intermedio',
    material: 'Acrílico',
    needle: '3.00 - 3.50mm',
    video: { thumbnail: toteBag },
    files: ['patron_bolsitos.pdf'],
    comments: [],
  },
  {
    id: 'funda-bolso-tricolor',
    title: 'Funda/bolso tricolor',
    name: 'Funda/bolso tricolor',
    author: users.flowers,
    image: fundaSwitch,
    description: 'Funda tricolor que también sirve de bolsito. ¡Dos en uno!',
    level: 'Intermedio',
    material: 'Algodón',
    needle: '3.00 - 3.50mm',
    video: { thumbnail: toteBag },
    files: ['patron_funda_bolso.pdf'],
    comments: [],
  },
  {
    id: 'manta-conejitos',
    title: 'Manta de conejitos<3',
    name: 'Manta conejitos',
    author: users.loveCrochet,
    image: mantaConejitos,
    description: 'Manta de bebé con conejitos 🐰 hecha a base de cuadrados.',
    level: 'Avanzado',
    material: 'Lana',
    thickness: 'Grueso',
    needle: '5.50 - 6.50mm',
    video: { thumbnail: grannySquares },
    files: ['patron_manta.pdf'],
    comments: [],
  },
  {
    id: 'bolso-abejas',
    title: 'Bolso abejas 🐝',
    name: 'Bolso abejas',
    author: users.principiante,
    image: bolsoAbejas,
    description: 'Mi primer bolso con abejitas y flores 🌼',
    level: 'Principiante',
    material: 'Algodón',
    needle: '4.00 - 5.00mm',
    video: { thumbnail: toteBag },
    files: [],
    comments: [],
  },
  {
    id: 'top-rosas',
    title: 'Top de rosas 🌹',
    name: 'Top de rosas',
    author: users.flowers,
    image: topRosas,
    description: 'Top con granny squares de rosas para el verano.',
    level: 'Avanzado',
    material: 'Algodón',
    thickness: 'Fino',
    needle: '2.00 - 2.50mm',
    video: { thumbnail: grannySquares },
    files: ['patron_top_rosas.pdf'],
    comments: [],
  },
]

/** Guardados con los que empieza la demo (como en el diseño) */
export const initialSaved = [
  'granny-fresas',
  'granny-ribbon',
  'bolso-tricolor',
  'funda-switch',
  'cuadrado-basico',
  'top-mariposa-mio',
  'manta-conejitos',
  'mini-bolsa-floral',
]

/** Búsquedas recientes con las que empieza la demo */
export const initialRecents = ['top-rosas', 'granny-ribbon', 'manta-conejitos', 'bolso-abejas']
