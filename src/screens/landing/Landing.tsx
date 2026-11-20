import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, type BadgeKind } from '../../components/Badge'
import logo from '../../assets/logo.png'
import underline from '../../assets/landing/underline.svg'
import arrowRight from '../../assets/landing/arrow-right.svg'
import heartBadge from '../../assets/landing/heart-badge.svg'
import bookmarkBadge from '../../assets/landing/bookmark-badge.svg'
import heroYarnBall1 from '../../assets/landing/hero-yarnball-1.svg'
import heroYarnBall2 from '../../assets/landing/hero-yarnball-2.svg'
import heroSparkle1 from '../../assets/landing/hero-sparkle-1.svg'
import heroSparkle2 from '../../assets/landing/hero-sparkle-2.svg'
import threadLine from '../../assets/landing/thread-line.svg'
import shotFeed from '../../assets/landing/hero-1.png'
import shotPost from '../../assets/landing/hero-2.png'
import shotOnboarding from '../../assets/landing/hero-3.png'
import community1 from '../../assets/landing/community-1.jpg'
import community2 from '../../assets/landing/community-2.jpg'
import community3 from '../../assets/landing/community-3.jpg'
import community4 from '../../assets/landing/community-4.jpg'
import community5 from '../../assets/landing/community-5.jpg'
import community6 from '../../assets/landing/community-6.jpg'
import cardBookmark from '../../assets/landing/card-bookmark.svg'
import cardHeart from '../../assets/landing/card-heart.svg'
import cardComment from '../../assets/landing/card-comment.svg'
import stepArrow from '../../assets/landing/step-sparkle.svg'
import star from '../../assets/landing/star.svg'
import ctaArrow from '../../assets/landing/cta-arrow.svg'
import ctaYarnBall1 from '../../assets/landing/cta-yarnball-1.svg'
import ctaYarnBall2 from '../../assets/landing/cta-yarnball-2.svg'
import ctaSparkle1 from '../../assets/landing/cta-sparkle-1.svg'
import ctaSparkle2 from '../../assets/landing/cta-sparkle-2.svg'
import ctaIcon from '../../assets/landing/cta-icon.svg'
import instagram from '../../assets/landing/social-1.svg'
import twitter from '../../assets/landing/social-2.svg'
import youtube from '../../assets/landing/social-3.svg'
import './Landing.css'

const nav = [
  { href: '#inicio', label: 'Inicio' },
  { href: '#descubre', label: 'Descubre' },
  { href: '#comunidad', label: 'Comunidad' },
  { href: '#como-funciona', label: 'Cómo funciona' },
]

const avatars = [
  { initial: 'M', color: 'var(--rosa)' },
  { initial: 'C', color: 'var(--azul-claro)' },
  { initial: 'L', color: 'var(--amarillo)' },
  { initial: 'A', color: 'var(--lila)' },
]

const values = [
  { emoji: '✨', title: 'Inspírate', text: 'Encuentra proyectos, técnicas e ideas creadas por personas de todos los niveles.' },
  { emoji: '📖', title: 'Aprende', text: 'Consulta patrones, materiales y vídeos vinculados directamente a cada proyecto.' },
  { emoji: '🧶', title: 'Comparte', text: 'Publica tus creaciones, recibe comentarios y ayuda a otras personas de la comunidad.' },
]

type CommunityPost = {
  image: string
  initials: string
  color: string
  user: string
  tag: string
  tagKind: BadgeKind
  title: string
  likes: number
  comments: number
}

const communityPosts: CommunityPost[] = [
  { image: community1, initials: 'LC', color: 'var(--azul-claro)', user: '@lana_crochet', tag: 'Principiante', tagKind: 'nivel', title: 'Bolso de rayas ¡¡superfeliz con el resultado!! 🧡', likes: 142, comments: 18 },
  { image: community2, initials: 'AW', color: 'var(--rosa)', user: '@amigurumi_world', tag: 'Algodón', tagKind: 'material', title: 'Mi conejita de primavera 🐰 patrón en mi perfil', likes: 289, comments: 34 },
  { image: community3, initials: 'FL', color: 'var(--amarillo)', user: '@fibra_libre', tag: 'Intermedio', tagKind: 'nivel', title: 'Punto fantasía en azul y amarillo, lo que me encanta 💙', likes: 97, comments: 11 },
  { image: community4, initials: 'TM', color: 'var(--lila)', user: '@tejedora_mayor', tag: 'Avanzado', tagKind: 'nivel', title: 'Ranita con mono ¡¡terminada después de 3 semanas!! 🐸', likes: 203, comments: 27 },
  { image: community5, initials: 'CM', color: 'var(--azul-claro)', user: '@crochet_market', tag: '3.00 - 3.50mm', tagKind: 'aguja', title: 'Mercado de artesanía, todo a mano con amor 🛍️', likes: 78, comments: 9 },
  { image: community6, initials: 'YS', color: 'var(--rosa)', user: '@yarn_studio', tag: 'Lana', tagKind: 'material', title: 'Nueva colección de lanas de otoño en el estudio 🍂', likes: 156, comments: 22 },
]

const steps = [
  { image: shotFeed, color: 'var(--amarillo)', width: 300, title: 'Descubre', text: 'Busca proyectos según tu nivel, estilo o técnica.' },
  { image: shotPost, color: 'var(--azul-claro)', width: 300, title: 'Guarda y aprende', text: 'Consulta materiales, patrones y tutoriales cuando los necesites.' },
  { image: shotOnboarding, color: 'var(--rosa)', width: 420, title: 'Crea y comparte', text: 'Publica el resultado, recibe feedback y ayuda a inspirar a la comunidad.' },
]

const features = [
  { emoji: '🏠', title: 'Feed personalizado', text: 'Proyectos seleccionados según tus gustos, nivel y técnicas favoritas.' },
  { emoji: '🔍', title: 'Buscador avanzado', text: 'Filtra por categoría, nivel, materiales o tipo de punto.' },
  { emoji: '🎬', title: 'Patrones y vídeos', text: 'Cada publicación puede incluir patrón descargable y tutorial en vídeo.' },
  { emoji: '👤', title: 'Perfiles completos', text: 'Proyectos propios, guardados, seguidoras y a quién sigues, en un solo lugar.' },
]

const testimonials = [
  { quote: 'Antes guardaba vídeos y patrones en sitios diferentes. Ahora puedo encontrar todo desde el mismo proyecto.', initials: 'MT', color: 'var(--amarillo)', name: 'Marta', level: 'Nivel Principiante' },
  { quote: 'Me encanta poder compartir los cambios que hago en cada patrón y ver cómo lo adaptan otras personas.', initials: 'CL', color: 'var(--rosa)', name: 'Clara', level: 'Nivel Avanzada' },
  { quote: 'Cuando me atasco, siempre encuentro a alguien que puede ayudarme.', initials: 'LU', color: 'var(--azul-claro)', name: 'Lucía', level: 'Nivel Intermedia' },
]

const footerLinks = [
  { href: '#descubre', label: 'Sobre YarnOn' },
  { href: '#comunidad', label: 'Comunidad' },
  { href: '#como-funciona', label: 'Ayuda' },
]

export function Landing() {
  return (
    <div className="landing">
      <header className="landing-header">
        <div className="landing__container landing-header__inner">
          <a href="#inicio" className="landing-header__logo" aria-label="YarnOn, inicio">
            <img src={logo} alt="YarnOn" />
          </a>
          <nav className="landing-header__nav" aria-label="Secciones">
            {nav.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>
          <div className="landing-header__actions">
            <Link to="/app/login" className="lbtn lbtn--secondary">
              Iniciar sesión
            </Link>
            <Link to="/app/onboarding" className="lbtn lbtn--primary">
              Únete a YarnOn
            </Link>
          </div>
        </div>
      </header>

      <main>
        <Hero />
        <ValueProps />
        <Community />
        <HowItWorks />
        <Features />
        <Testimonials />
        <CtaFinal />
      </main>

      <footer className="landing-footer">
        <div className="landing__container">
          <div className="landing-footer__top">
            <div className="landing-footer__brand">
              <img className="landing-footer__logo" src={logo} alt="YarnOn" />
              <p>La comunidad donde cada punto cuenta.</p>
              <div className="landing-footer__social">
                {[
                  { icon: instagram, label: 'Instagram' },
                  { icon: twitter, label: 'X (Twitter)' },
                  { icon: youtube, label: 'YouTube' },
                ].map((s) => (
                  <span key={s.label} className="landing-footer__social-btn" title={s.label} aria-label={s.label} role="img">
                    <img src={s.icon} alt="" />
                  </span>
                ))}
              </div>
            </div>
            <nav className="landing-footer__links" aria-label="Pie de página">
              {footerLinks.map((l) => (
                <a key={l.label} href={l.href}>
                  {l.label}
                </a>
              ))}
              <Link to="/app/proximamente">Privacidad</Link>
              <Link to="/app/proximamente">Términos</Link>
            </nav>
          </div>
          <p className="landing-footer__copy">© 2026 YarnOn. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  )
}

function Hero() {
  return (
    <section id="inicio" className="landing-hero">
      <img className="landing-deco landing-hero__ball-1" src={heroYarnBall1} alt="" />
      <img className="landing-deco landing-hero__ball-2" src={heroYarnBall2} alt="" />
      <img className="landing-deco landing-hero__sparkle-1" src={heroSparkle1} alt="" />
      <img className="landing-deco landing-hero__sparkle-2" src={heroSparkle2} alt="" />
      <img className="landing-deco landing-hero__thread" src={threadLine} alt="" />

      <div className="landing__container landing-hero__inner">
        <div className="landing-hero__copy">
          <span className="landing-hero__eyebrow">Red social de crochet</span>
          <h1 className="landing-hero__title">
            Todo tu mundo de crochet, <span className="landing-hero__title-accent">en un mismo lugar</span>
          </h1>
          <img className="landing-hero__underline" src={underline} alt="" />
          <p className="landing-hero__lead">
            Descubre proyectos, comparte tus creaciones y aprende junto a una comunidad que entiende tu pasión por tejer.
          </p>
          <div className="landing-hero__ctas">
            <Link to="/app/onboarding" className="lbtn lbtn--primary lbtn--raised">
              Únete a la comunidad
              <img src={arrowRight} alt="" />
            </Link>
            <a href="#comunidad" className="lbtn lbtn--secondary">
              Descubre proyectos
            </a>
          </div>
          <div className="landing-hero__proof">
            <div className="landing-hero__avatars">
              {avatars.map((a) => (
                <span key={a.initial} style={{ background: a.color }}>
                  {a.initial}
                </span>
              ))}
            </div>
            <p>+12.000 creadoras ya están aquí</p>
          </div>
        </div>

        <div className="landing-hero__visual">
          <div className="landing-hero__collage">
            <figure className="landing-shot landing-hero__shot-1">
              <img src={shotFeed} alt="Pantalla de inicio de la app YarnOn" />
            </figure>
            <figure className="landing-shot landing-hero__shot-2">
              <img src={shotPost} alt="Publicación con comentarios en YarnOn" />
            </figure>
            <figure className="landing-shot landing-hero__shot-3">
              <img src={shotOnboarding} alt="Pantallas de bienvenida de YarnOn" />
            </figure>
            <span className="landing-hero__chip landing-hero__chip--likes">
              <img src={heartBadge} alt="" />
              142 me gustas
            </span>
            <span className="landing-hero__chip landing-hero__chip--saved">
              <img src={bookmarkBadge} alt="" />
              Guardado!
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

function SectionHeading({ title, text }: { title: string; text?: string }) {
  return (
    <div className="landing-heading">
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  )
}

function ValueProps() {
  return (
    <section id="descubre" className="landing-section landing-section--white">
      <div className="landing__container">
        <SectionHeading
          title="De la inspiración al proyecto terminado"
          text="YarnOn reúne proyectos, patrones, tutoriales y comunidad para que no tengas que guardar cada cosa en una plataforma diferente."
        />
        <div className="landing-values">
          {values.map((v) => (
            <article key={v.title} className="landing-value">
              <span className="landing-value__emoji" aria-hidden="true">
                {v.emoji}
              </span>
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Community() {
  return (
    <section id="comunidad" className="landing-section landing-section--cream">
      <div className="landing__container">
        <div className="landing-community__head">
          <div>
            <h2>Una comunidad hecha para quienes aman tejer</h2>
            <p>Comparte avances, pregunta tus dudas y conecta con personas que disfrutan del crochet tanto como tú.</p>
          </div>
          <Link to="/app/inicio" className="lbtn lbtn--primary">
            Ver todo el feed
          </Link>
        </div>
        <div className="landing-community__grid">
          {communityPosts.map((post) => (
            <CommunityCard key={post.user} post={post} />
          ))}
        </div>
      </div>
    </section>
  )
}

function CommunityCard({ post }: { post: CommunityPost }) {
  const [liked, setLiked] = useState(false)
  const [saved, setSaved] = useState(false)

  return (
    <article className="landing-card">
      <div className="landing-card__media">
        <img src={post.image} alt={post.title} />
        <button
          type="button"
          className={`landing-card__save${saved ? ' is-active' : ''}`}
          aria-pressed={saved}
          aria-label={saved ? 'Quitar de guardados' : 'Guardar'}
          onClick={() => setSaved(!saved)}
        >
          <img src={cardBookmark} alt="" />
        </button>
      </div>
      <div className="landing-card__body">
        <div className="landing-card__author">
          <span className="landing-avatar" style={{ background: post.color }}>
            {post.initials}
          </span>
          <span className="landing-card__user">{post.user}</span>
          <Badge kind={post.tagKind} className="landing-card__tag">
            {post.tag}
          </Badge>
        </div>
        <p className="landing-card__title">{post.title}</p>
        <div className="landing-card__actions">
          <button
            type="button"
            className={`landing-card__action landing-card__action--like${liked ? ' is-active' : ''}`}
            aria-pressed={liked}
            aria-label="Me gusta"
            onClick={() => setLiked(!liked)}
          >
            <img src={cardHeart} alt="" />
            {post.likes + (liked ? 1 : 0)}
          </button>
          <span className="landing-card__action" aria-label={`${post.comments} comentarios`}>
            <img src={cardComment} alt="" />
            {post.comments}
          </span>
        </div>
      </div>
    </article>
  )
}

function HowItWorks() {
  return (
    <section id="como-funciona" className="landing-section landing-section--white">
      <div className="landing__container">
        <SectionHeading title="Cómo funciona" text="Tres pasos para estar en el corazón de la comunidad crochet." />
        <ol className="landing-steps">
          {steps.map((s, i) => (
            <li key={s.title} className="landing-step">
              <figure className="landing-shot landing-step__shot" style={{ background: s.color, width: s.width }}>
                <img src={s.image} alt="" />
              </figure>
              <span className="landing-step__number">{String(i + 1).padStart(2, '0')}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              {i < steps.length - 1 && <img className="landing-step__arrow" src={stepArrow} alt="" />}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Features() {
  return (
    <section className="landing-section landing-section--features">
      <div className="landing__container">
        <SectionHeading title="Todo lo que necesitas para seguir creando" />
        <div className="landing-features">
          {features.map((f) => (
            <article key={f.title} className="landing-feature">
              <span className="landing-feature__emoji" aria-hidden="true">
                {f.emoji}
              </span>
              <div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Testimonials() {
  return (
    <section className="landing-section landing-section--white">
      <div className="landing__container">
        <SectionHeading title="Crecer también es aprender juntos/as" />
        <div className="landing-testimonials">
          {testimonials.map((t) => (
            <figure key={t.name} className="landing-testimonial">
              <div className="landing-testimonial__stars" aria-label="5 de 5 estrellas" role="img">
                {Array.from({ length: 5 }, (_, i) => (
                  <img key={i} src={star} alt="" />
                ))}
              </div>
              <blockquote>“{t.quote}”</blockquote>
              <figcaption>
                <span className="landing-avatar landing-avatar--lg" style={{ background: t.color }}>
                  {t.initials}
                </span>
                <span>
                  <strong>{t.name}</strong>
                  <small>{t.level}</small>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

function CtaFinal() {
  return (
    <section className="landing-cta">
      <img className="landing-deco landing-cta__ball-1" src={ctaYarnBall1} alt="" />
      <img className="landing-deco landing-cta__ball-2" src={ctaYarnBall2} alt="" />
      <img className="landing-deco landing-cta__sparkle-1" src={ctaSparkle1} alt="" />
      <img className="landing-deco landing-cta__sparkle-2" src={ctaSparkle2} alt="" />
      <img className="landing-deco landing-cta__icon" src={ctaIcon} alt="" />

      <div className="landing-cta__inner">
        <h2>Tu próximo proyecto empieza aquí</h2>
        <p>Únete a YarnOn y forma parte de una comunidad que comparte, aprende y crea punto a punto.</p>
        <Link to="/app/registro" className="lbtn lbtn--light">
          Crear mi cuenta
          <img src={ctaArrow} alt="" />
        </Link>
      </div>
    </section>
  )
}
