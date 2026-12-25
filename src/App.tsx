import { useEffect, useRef } from 'react'
import { profile, education, experience, hackathons, projects, skills, TEAM_LABEL, type Project } from './data'
import { useMotion } from './motion'

const gh = `https://github.com/${profile.github}`

export default function App() {
  const root = useRef<HTMLDivElement>(null)
  useMotion(root)

  return (
    <div ref={root}>
      <a className="skip" href="#main">Skip to content</a>
      <header className="nav">
        <a href="#top" className="nav-mark">{profile.initials}<span className="sr-only">, {profile.name}, back to top</span></a>
        <nav aria-label="Sections">
          <a href="#wins">Wins</a>
          <a href="#work">Work</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="main">
        <Hero />
        <About />
        <Wins />
        <Timeline />
        <Work />
        <Skills />
        <Contact />
      </main>

      <footer className="foot">
        <p>© {new Date().getFullYear()} {profile.name}, {profile.location}</p>
        <a href="#top">Back to top</a>
      </footer>
    </div>
  )
}

function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = canvas.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
    if (nav.connection?.saveData) return
    const lowPower = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4 || matchMedia('(pointer: coarse)').matches
    let field: import('./field').Field | null = null
    let dead = false
    const onScroll = () => field?.setScroll(Math.min(1, scrollY / innerHeight))
    const go = () =>
      import('./field').then(async ({ startField }) => {
        if (dead) return
        field = await startField(el, lowPower).catch(() => null)
        if (dead) return field?.destroy()
        if (field) document.documentElement.classList.add('gl-on')
        onScroll()
      })
    const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 200))
    idle(go)
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      dead = true
      removeEventListener('scroll', onScroll)
      field?.destroy()
    }
  }, [])

  return (
    <section className="hero" id="top" aria-labelledby="hero-name">
      <canvas ref={canvas} className="hero-gl" aria-hidden="true" />
      <div className="hero-fallback" aria-hidden="true">{profile.initials}</div>
      <div className="hero-copy">
        <p className="hero-kicker" data-hero-fade>AI/ML student in {profile.location.split(',')[0]}</p>
        <h1 id="hero-name" className="hero-name" data-split-hero>
          <span className="sr-only">{profile.name}</span>
          <span aria-hidden="true">{profile.last}</span>
          <span aria-hidden="true">{profile.first}</span>
        </h1>
        <p className="hero-intro" data-hero-fade>{profile.intro}</p>
        <div className="hero-cta" data-hero-fade>
          <a className="btn btn-solid" href="#work">See the work</a>
          <a className="btn" href={`mailto:${profile.email}`}>Email me</a>
        </div>
      </div>
      <p className="hero-scroll" aria-hidden="true" data-hero-fade>Scroll</p>
    </section>
  )
}

function Portrait() {
  return (
    <figure className="portrait">
      {profile.photo ? (
        <img src={profile.photo} alt={`Portrait of ${profile.name}`} width={600} height={750} loading="lazy" decoding="async" />
      ) : (
        <div className="monogram" role="img" aria-label={`${profile.initials} monogram for ${profile.name}`}>
          <span>{profile.initials}</span>
        </div>
      )}
    </figure>
  )
}

function About() {
  const pct = (education.cgpa / education.cgpaScale) * 100
  return (
    <section className="about wrap" id="about" aria-labelledby="about-h">
      <h2 id="about-h" className="sr-only">About</h2>
      <p className="statement" data-split-words>{profile.statement}</p>
      <div className="about-grid">
        <Portrait />
        <div className="edu">
          <div className="gauge" aria-hidden="true">
            <svg viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" className="gauge-track" />
              <circle cx="60" cy="60" r="52" className="gauge-fill" pathLength="100" style={{ strokeDasharray: `${pct} 100` }} data-gauge />
            </svg>
            <span className="gauge-num" data-count={education.cgpa}>{education.cgpa.toFixed(2)}</span>
          </div>
          <dl className="edu-facts">
            <div>
              <dt>CGPA</dt>
              <dd>{education.cgpa} out of {education.cgpaScale}</dd>
            </div>
            <div>
              <dt>Degree</dt>
              <dd>{education.degree}</dd>
            </div>
            <div>
              <dt>University</dt>
              <dd>{education.school}</dd>
            </div>
            <div>
              <dt>Graduating</dt>
              <dd>{education.graduation}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  )
}

const star = <svg viewBox="0 0 24 24" width="40%" height="40%"><path fill="currentColor" d="M12 2l2.6 6.9L22 9.3l-5.8 4.6 2 7.1L12 17l-6.2 4 2-7.1L2 9.3l7.4-.4z" /></svg>

// rank 0 = "Winner" with no placing given: show a star rather than claim a number
function Medal({ rank }: { rank: number }) {
  return (
    <div className={`medal medal-${rank || 'w'}`} aria-hidden="true">
      <svg viewBox="0 0 100 100" className="medal-laurel">
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i}>
            <ellipse cx="50" cy="8" rx="3.2" ry="7" transform={`rotate(${-120 + i * 13} 50 50) rotate(-25 50 8)`} />
            <ellipse cx="50" cy="8" rx="3.2" ry="7" transform={`rotate(${120 - i * 13} 50 50) rotate(25 50 8)`} />
          </g>
        ))}
      </svg>
      <span className="medal-face">{rank ? rank : star}</span>
    </div>
  )
}

function Wins() {
  return (
    <section className="wins" id="wins" aria-labelledby="wins-h" data-wins>
      <div className="wins-head wrap">
        <h2 id="wins-h" className="h2">
          <span className="wins-count" data-count="8">8</span> hackathon wins
        </h2>
        <p className="lede">{hackathons.note}</p>
      </div>
      <div className="wins-viewport">
        <ol className="wins-track" data-wins-track>
          {hackathons.list.map((w) => (
            <li className="trophy" key={w.event} data-tilt>
              <Medal rank={w.rank} />
              <h3 className="trophy-event">{w.event}</h3>
              <p className="trophy-detail">{w.detail}</p>
              <p className="trophy-result">{w.result}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Timeline() {
  return (
    <section className="exp wrap" id="experience" aria-labelledby="exp-h">
      <h2 id="exp-h" className="h2">Where I have worked and learned</h2>
      <div className="exp-body" data-timeline>
      <span className="exp-rail" aria-hidden="true"><span data-rail /></span>
      <ol className="exp-list">
        {experience.map((e) => (
          <li key={e.org} className="exp-item">
            <h3 className="exp-org">{e.org}</h3>
            {(e.role || e.dates) && (
              <p className="exp-meta">
                {e.role}
                {e.role && e.dates ? ', ' : ''}
                {e.dates && <time>{e.dates}</time>}
              </p>
            )}
          </li>
        ))}
      </ol>
      </div>
    </section>
  )
}

function ProjectLinks({ p }: { p: Project }) {
  return (
    <p className="proj-links">
      {p.live && (
        <a href={p.live} target="_blank" rel="noopener">Live site<span className="sr-only"> for {p.name} (opens in a new tab)</span></a>
      )}
      <a href={p.repo} target="_blank" rel="noopener">Source<span className="sr-only"> code for {p.name} (opens in a new tab)</span></a>
    </p>
  )
}

function Work() {
  const team = projects.filter((p) => p.team)
  const solo = projects.filter((p) => !p.team)
  return (
    <section className="work wrap" id="work" aria-labelledby="work-h">
      <h2 id="work-h" className="h2">Things I have built</h2>
      <div className="feature-list">
        {team.map((p) => (
          <article className="feature" key={p.name}>
            <div className="feature-shot" data-reveal-img>
              <img
                src={`/projects/${p.image}.webp`}
                srcSet={`/projects/${p.image}-480.webp 480w, /projects/${p.image}.webp 960w`}
                sizes="(min-width: 900px) 52vw, 92vw"
                width={960}
                height={600}
                loading="lazy"
                decoding="async"
                alt={`Screenshot of ${p.name}`}
              />
            </div>
            <div className="feature-copy">
              <p className="badge">{TEAM_LABEL}</p>
              <h3 className="feature-name">{p.name}</h3>
              <p className="feature-blurb">{p.blurb}</p>
              <ul className="tags" aria-label="Topics">
                {p.tags.map((t) => <li key={t}>{t}</li>)}
              </ul>
              <ProjectLinks p={p} />
            </div>
          </article>
        ))}
      </div>

      <h3 className="h3 solo-h">On my own</h3>
      <ul className="solo">
        {solo.map((p) => (
          <li key={p.name}>
            <a href={p.repo} target="_blank" rel="noopener" className="solo-row">
              <span className="solo-name">{p.name}</span>
              <span className="solo-blurb">{p.blurb}</span>
              <span className="solo-go" aria-hidden="true">↗</span>
              <span className="sr-only"> (source on GitHub, opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Skills() {
  return (
    <section className="skills wrap" id="skills" aria-labelledby="skills-h">
      <h2 id="skills-h" className="h2">Tools I reach for</h2>
      <div className="skills-grid">
        {skills.map((g) => (
          <div key={g.group}>
            <h3 className="h3">{g.group}</h3>
            <ul className="skill-list">
              {g.items.map((s) => <li key={s}>{s}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section className="contact wrap" id="contact" aria-labelledby="contact-h">
      <h2 id="contact-h" className="contact-h">Working on AI that has to be right? Let’s talk.</h2>
      <a className="contact-mail" href={`mailto:${profile.email}`} data-magnet>
        {profile.email}
      </a>
      <ul className="contact-links">
        <li><a href={gh} target="_blank" rel="noopener me">GitHub<span className="sr-only"> (opens in a new tab)</span></a></li>
        {profile.linkedin && (
          <li><a href={profile.linkedin} target="_blank" rel="noopener me">LinkedIn<span className="sr-only"> (opens in a new tab)</span></a></li>
        )}
      </ul>
    </section>
  )
}
