import { Link } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import usePageTitle from '../hooks/usePageTitle'

const FEATURES = [
  {
    number: '01',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M7 3.75h7l4.25 4.5v12H7a2 2 0 0 1-2-2v-12a2.5 2.5 0 0 1 2-2.5Z" />
        <path d="M14 4v5h4M8.5 13h7M8.5 16.5h7" />
      </svg>
    ),
    title: 'Build a resume that feels like you',
    text: 'Start from a clean template, add your experience, and create a sharp one-page resume.',
    color: 'violet',
  },
  {
    number: '02',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 19.25V5.75A1.75 1.75 0 0 1 5.75 4h12.5A1.75 1.75 0 0 1 20 5.75v12.5A1.75 1.75 0 0 1 18.25 20H5.75A1.75 1.75 0 0 1 4 18.25" />
        <path d="m7.5 15 3-3 2 2 4-5M7.5 8.5h1" />
      </svg>
    ),
    title: 'Know where you can improve',
    text: 'Get a clear resume score, spot missing details, and make your strongest points stand out.',
    color: 'blue',
  },
  {
    number: '03',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 3.75v16.5M3.75 12h16.5M6.16 6.16l11.68 11.68m0-11.68L6.16 17.84" />
        <circle cx="12" cy="12" r="8.25" />
      </svg>
    ),
    title: 'Find your fit, then feel ready',
    text: 'Compare your resume to a job description and practice interview questions based on your experience.',
    color: 'mint',
  },
]

const STEPS = [
  { title: 'Create or upload', text: 'Bring your resume or build one from scratch.' },
  { title: 'Make it stronger', text: 'Use practical feedback to sharpen your story.' },
  { title: 'Get interview-ready', text: 'Match a role and practice with confidence.' },
]

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      A
    </span>
  )
}

export default function Landing() {
  const { user } = useAuth()
  usePageTitle('')

  const primaryHref = user ? '/dashboard' : '/register'
  const primaryLabel = user ? 'Go to your dashboard' : 'Get started for free'

  return (
    <main className="landing-page">
      <header className="landing-header">
        <div className="landing-header-inner">
          <Link to="/" className="brand-lockup" aria-label="AI Resume Coach home">
            <BrandMark />
            <span>AI Resume Coach</span>
          </Link>
          <nav className="landing-nav" aria-label="Main navigation">
            <a href="#features">What you can do</a>
            <a href="#how-it-works">How it works</a>
          </nav>
          <div className="landing-header-actions">
            {user ? (
              <Link to="/dashboard" className="landing-button landing-button-primary landing-button-small">
                Dashboard <span aria-hidden="true">↗</span>
              </Link>
            ) : (
              <>
                <Link to="/login" className="landing-login">Log in</Link>
                <Link to="/register" className="landing-button landing-button-primary landing-button-small">
                  Get started <span aria-hidden="true">↗</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-inner">
          <div className="hero-copy">
            <div className="hero-eyebrow"><span className="eyebrow-dot" /> YOUR CAREER, WITH A CLEARER PLAN</div>
            <h1>Transform your resume into your <span className="hero-heading-accent">next opportunity.</span></h1>
            <p className="hero-description">
              Build a standout resume, find the right role, and walk into your next interview ready.
            </p>
            <div className="hero-actions">
              <Link to={primaryHref} className="landing-button landing-button-primary landing-button-large">
                {primaryLabel}<span className="button-arrow" aria-hidden="true">↗</span>
              </Link>
              <a href="#how-it-works" className="hero-secondary-link">
                Explore the toolkit <span aria-hidden="true">↓</span>
              </a>
            </div>
            <div className="hero-reassurance">
              <span className="hero-proof-pill"><span>✳</span> Resume builder</span>
              <span className="hero-proof-pill"><span>✳</span> Job matching</span>
              <span className="hero-proof-pill"><span>✳</span> Interview practice</span>
            </div>
          </div>
          <span className="hero-side-note hero-side-note-left">50+ happy clients</span>
          <span className="hero-side-note hero-side-note-right">Your next role starts here</span>
        </div>
        <div className="hero-bottom">
          <span>MADE FOR YOUR NEXT CHAPTER</span>
          <div className="hero-bottom-line" />
          <span>ONE STEP AT A TIME</span>
        </div>
      </section>

      <section className="landing-features" id="features">
        <div className="section-container">
          <div className="section-heading">
            <div>
              <div className="section-eyebrow">ONE TOOLKIT. BIGGER POSSIBILITIES.</div>
              <h2>Everything you need for <span>what comes next.</span></h2>
            </div>
            <p>From the first draft to the final interview, take the next step with a little more clarity.</p>
          </div>
          <div className="feature-grid">
            {FEATURES.map((feature) => (
              <article className={`feature-card feature-card-${feature.color}`} key={feature.number}>
                <div className="feature-card-top">
                  <span className="feature-icon">{feature.icon}</span>
                  <span className="feature-number">{feature.number}</span>
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
                <span className="feature-card-arrow" aria-hidden="true">↗</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-process" id="how-it-works">
        <div className="section-container process-container">
          <div className="process-intro">
            <div className="section-eyebrow">A LITTLE PROGRESS GOES A LONG WAY</div>
            <h2>Small steps.<br /><span>Real momentum.</span></h2>
            <p>No complicated setup. Just practical tools that help you show up as your best self.</p>
            <Link to={primaryHref} className="process-link">{primaryLabel} <span aria-hidden="true">↗</span></Link>
          </div>
          <ol className="process-list">
            {STEPS.map((step, index) => (
              <li className="process-step" key={step.title}>
                <span className="process-step-number">0{index + 1}</span>
                <div className="process-step-copy">
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
                <span className="process-step-arrow" aria-hidden="true">↗</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="landing-cta">
        <div className="cta-inner">
          <div className="cta-sparkle" aria-hidden="true">✳</div>
          <div>
            <div className="cta-eyebrow">YOUR NEXT CHAPTER IS WAITING</div>
            <h2>Ready when you are.</h2>
            <p>Start building a career story you’re excited to share.</p>
          </div>
          <Link to={primaryHref} className="landing-button landing-button-light">
            {primaryLabel}<span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      <footer className="landing-footer">
        <Link to="/" className="brand-lockup footer-brand">
          <BrandMark />
          <span>AI Resume Coach</span>
        </Link>
        <p>Make your next move a little more confidently.</p>
        <span className="footer-note">AI feedback is for practice and does not predict hiring outcomes.</span>
      </footer>
    </main>
  )
}
