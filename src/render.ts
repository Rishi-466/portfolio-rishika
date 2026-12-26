// Builds the whole page as an HTML string from data.ts. Runs at build time (see vite.config.ts),
// so every word ships as real DOM text; the browser only adds motion on top.
import { profile, education, experience, hackathons, projects, skills, copy, TEAM_LABEL, type Win } from './data.ts'

const esc = (s: string | number) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

// Chapter order drives the 3D stations too (src/chapters.ts must list the same ids).
import { chapters } from './chapters.ts'

const words = (s: string) =>
  s
    .split(' ')
    .map((w, i) => `<span class="w"><span style="--i:${i}">${esc(w)}</span></span>`)
    .join(' ')

const chars = (s: string, from = 0) =>
  [...s].map((c, i) => `<span class="c" style="--i:${from + i}">${esc(c)}</span>`).join('')

const ext = (href: string, label: string, cls = 'link') =>
  `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}<span aria-hidden="true"> ↗</span></a>`

const kicker = (n: number, label: string) =>
  `<p class="kicker rv"><span class="num">${String(n).padStart(2, '0')}</span>${esc(label)}</p>`

function section(id: string, inner: string, extra = '') {
  const i = chapters.findIndex((c) => c.id === id)
  const c = chapters[i]
  return `<section class="ch ch-${id} side-${c.side > 0 ? 'l' : c.side < 0 ? 'r' : 'c'}${c.dark ? ' dark' : ''}" id="${id}" data-i="${i}" style="--c:${c.bg};--runway:${c.runway}" aria-labelledby="h-${id}">
  ${extra}<div class="pin"><div class="panel" id="p-${id}"><button class="grip" type="button" aria-expanded="false" aria-controls="p-${id}"><span class="sr">Show more of this chapter</span></button>${inner}</div></div>
</section>`
}

const avatar = profile.photo
  ? `<img class="avatar" src="${esc(profile.photo)}" alt="Portrait of ${esc(profile.name)}" width="96" height="96" />`
  : `<span class="avatar" aria-hidden="true">${esc(profile.initials)}</span>`

function hero() {
  const last = profile.last.toUpperCase()
  const first = profile.first.toUpperCase()
  return section(
    'top',
    `<p class="eyebrow rv">${esc(copy.heroEyebrow)}</p>
    <p class="lead rv">${esc(copy.heroLead)}</p>
    <p class="intro rv">${esc(profile.intro)}</p>
    <ul class="facts rv">
      <li><b>${hackathons.list.length}</b> hackathon wins</li>
      <li><b>${education.cgpa}</b> CGPA</li>
      <li><b>${projects.length}</b> projects</li>
    </ul>`,
    `<p class="cue" aria-hidden="true"><span class="cue-dot"></span>${esc(copy.heroCue)}</p><h1 class="name" id="h-top"><span class="sr">${esc(profile.name)}</span><span aria-hidden="true" class="name-l">${chars(last)}</span><span aria-hidden="true" class="name-l">${chars(first, last.length)}</span></h1>`,
  )
}

function about() {
  return section(
    'about',
    `${kicker(1, 'Who')}
    <h2 id="h-about">${words(copy.about)}</h2>
    <p class="body rv">${esc(profile.statement)}</p>
    <div class="cols rv">
      <div class="edu">
        ${avatar}
        <p class="label">Education</p>
        <p><strong>${esc(education.degree)}</strong></p>
        <p>${esc(education.school)} · Class of ${education.graduation}</p>
        <p class="cgpa"><b>${education.cgpa}</b><span>/ ${education.cgpaScale} CGPA</span></p>
      </div>
      <div>
        <p class="label">Experience</p>
        <ul class="orgs">
          ${experience
            .map(
              (e, i) =>
                `<li data-sync="org" data-k="${i}"><strong>${esc(e.org)}</strong>${e.role || e.dates ? `<span>${esc([e.role, e.dates].filter(Boolean).join(' · '))}</span>` : ''}</li>`,
            )
            .join('')}
        </ul>
      </div>
    </div>`,
  )
}

// A win photo. Never rendered wider than its largest file.
function photo(h: Win, sizes: string, cls = '') {
  const { w, h: ht, widths } = h.photo
  const src = (x: number) => `/wins/${h.slug}-${x}.webp`
  return `<img${cls ? ` class="${cls}"` : ''} src="${src(widths[0])}" srcset="${widths.map((x) => `${src(x)} ${x}w`).join(', ')}" sizes="${sizes}" width="${w}" height="${ht}" style="max-width:${w}px" loading="lazy" decoding="async" alt="${esc(h.alt)}" />`
}

function wins() {
  return section(
    'wins',
    `${kicker(2, 'Hackathons')}
    <h2 id="h-wins">${words(copy.wins)}</h2>
    <p class="body rv">${esc(hackathons.note)}</p>
    <ol class="wins rv">
      ${hackathons.list
        .map(
          (h, i) =>
            `<li data-sync="win" data-k="${i}"><a href="#win-${h.slug}"><span class="th">${photo(h, '(max-width: 600px) 150px, 240px')}</span><span class="n">${i + 1}</span><span class="ev"><strong>${esc(h.event)}</strong><small>${esc(h.detail)}</small></span><span class="res${h.rank ? ' placed' : ''}">${esc(h.result)}</span><span class="sr">: ${esc(copy.storyCta)}</span></a></li>`,
        )
        .join('')}
    </ol>
    <p class="hint rv">${esc(copy.winsHint)} <button class="link shake-btn" type="button">Surprise me</button></p>`,
    `<p class="giant" aria-hidden="true">${hackathons.list.length}</p>`,
  )
}

function project(id: string, n: number) {
  const p = projects[n]
  return section(
    id,
    `${kicker(3 + n, `Project ${n + 1} of 4`)}
    <h2 id="h-${id}">${words(p.name)}</h2>
    ${p.team ? `<p class="team rv">${esc(TEAM_LABEL)}</p>` : ''}
    ${p.line ? `<p class="line rv">${esc(p.line)}</p>` : ''}
    <p class="body rv">${esc(p.blurb)}</p>
    <ul class="tags rv">${p.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
    <p class="links rv">
      ${p.live ? ext(p.live, 'Open live', 'btn mag') : ''}
      ${p.how ? `<a class="btn ghost mag" href="#work-${id}">${esc(copy.howCta)}</a>` : ''}
      ${ext(p.repo, 'Code', 'btn ghost mag')}
    </p>
    ${
      p.image
        ? `<a class="shot rv" href="${p.how ? `#work-${id}` : esc(p.live || p.repo)}" tabindex="-1" aria-hidden="true"><img src="/projects/${p.image}-480.webp" srcset="/projects/${p.image}-480.webp 480w, /projects/${p.image}.webp 960w" sizes="320px" width="480" height="300" loading="lazy" decoding="async" alt="" /></a>`
        : ''
    }`,
  )
}

function solo() {
  return section(
    'solo',
    `${kicker(7, 'More work')}
    <h2 id="h-solo">${words(copy.solo)}</h2>
    <ul class="solo rv">
      ${projects
        .filter((p) => !p.team)
        .map(
          (p, i) =>
            `<li data-sync="solo" data-k="${i}"><h3>${esc(p.name)}</h3><span class="go">${p.live ? ext(p.live, 'Open live') + ' ' : ''}${ext(p.repo, 'Code')}</span><p>${esc(p.blurb)}</p></li>`,
        )
        .join('')}
    </ul>`,
  )
}

function skillset() {
  let k = 0
  return section(
    'skills',
    `${kicker(8, 'Toolkit')}
    <h2 id="h-skills">${words(copy.skills)}</h2>
    <div class="skills rv">
      ${skills
        .map(
          (g, gi) =>
            `<div class="grp g${gi}"><h3>${esc(g.group)} <span>${g.items.length}</span><a class="more" href="#skills-${gi}">${esc(copy.skillsCta)}<span aria-hidden="true"> \u2192</span></a></h3><ul>${g.items
              .map((s) => `<li data-sync="skill" data-k="${k++}">${esc(s)}</li>`)
              .join('')}</ul></div>`,
        )
        .join('')}
    </div>`,
  )
}

function contact() {
  return section(
    'contact',
    `${kicker(9, 'Contact')}
    <h2 id="h-contact">${words(copy.contact)}</h2>
    <p class="body rv">${esc(copy.contactNote)}</p>
    <p class="rv"><a class="mail mag" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></p>
    <p class="links rv">
      <button class="btn mag" type="button" id="copy-mail" data-mail="${esc(profile.email)}">Copy email</button>
      ${ext(`https://github.com/${profile.github}`, 'GitHub', 'btn ghost mag')}
      ${profile.linkedin ? ext(profile.linkedin, 'LinkedIn', 'btn ghost mag') : ''}
    </p>
    <footer class="foot rv">
      <p>© ${new Date().getFullYear()} ${esc(profile.name)} · ${esc(profile.location)}</p>
      <p>Team projects built with Nikshith Nooka.</p>
      <a href="#top">Back to the top ↑</a>
    </footer>`,
  )
}

// ── story cards: one native <dialog> each, opened by its #id (deep-linkable) ──
const PROJECT_IDS = ['govreason', 'govbench', 'geosick', 'plastivize']
const bgOf = (id: string) => chapters.find((c) => c.id === id)!.bg

function card(id: string, ch: string, kick: string, title: string, media: string, body: string, prev: string, next: string) {
  return `<dialog class="card" id="${id}" data-ch="${ch}" aria-labelledby="t-${id}" style="--c:${bgOf(ch)}">
  <span class="pegs" aria-hidden="true"><i></i><i></i></span>
  <div class="card-in">
    <div class="card-media">${media}</div>
    <div class="card-txt">
      <p class="kicker">${esc(kick)}</p>
      <h2 id="t-${id}">${esc(title)}</h2>
      ${body}
      <p class="card-nav"><a class="btn ghost small" href="#${prev}"><span aria-hidden="true">\u2190 </span>Previous</a><a class="btn ghost small" href="#${next}">Next<span aria-hidden="true"> \u2192</span></a></p>
    </div>
  </div>
  <button class="x" type="button" aria-label="Close" autofocus>\u00d7</button>
</dialog>`
}

function cards() {
  const L = hackathons.list
  const winCards = L.map((h, i) =>
    card(
      `win-${h.slug}`,
      'wins',
      `Win ${i + 1} of ${L.length}`,
      h.event,
      `<figure class="print">${photo(h, '(max-width: 820px) 88vw, 560px')}<figcaption>${esc(h.event)} \u00b7 ${esc(h.result)}</figcaption></figure>`,
      `<dl class="rows"><div><dt>Result</dt><dd><b class="res${h.rank ? ' placed' : ''}">${esc(h.result)}</b></dd></div>${h.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <p class="story">${esc(h.story)}</p>
      <p class="team">${esc(hackathons.credit)}</p>`,
      `win-${L[(i + L.length - 1) % L.length].slug}`,
      `win-${L[(i + 1) % L.length].slug}`,
    ),
  )
  const workCards = PROJECT_IDS.map((id, n) => {
    const p = projects[n]
    return card(
      `work-${id}`,
      id,
      `Project ${n + 1} of ${PROJECT_IDS.length} \u00b7 how it works`,
      p.name,
      p.image
        ? `<figure class="print wide"><img src="/projects/${p.image}-480.webp" srcset="/projects/${p.image}-480.webp 480w, /projects/${p.image}.webp 960w" sizes="(max-width: 820px) 88vw, 560px" width="960" height="600" loading="lazy" decoding="async" alt="Screenshot of ${esc(p.name)}" /><figcaption>${esc(p.line || p.name)}</figcaption></figure>`
        : '',
      `<p class="team">${esc(TEAM_LABEL)}</p>
      <p class="story">${esc(p.what || p.blurb)}</p>
      <ul class="how">${(p.how || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <p class="links">${p.live ? ext(p.live, 'Open live', 'btn small') : ''}${ext(p.repo, 'Code', 'btn ghost small')}</p>`,
      `work-${PROJECT_IDS[(n + PROJECT_IDS.length - 1) % PROJECT_IDS.length]}`,
      `work-${PROJECT_IDS[(n + 1) % PROJECT_IDS.length]}`,
    )
  })
  const skillCards = skills.map((g, gi) =>
    card(
      `skills-${gi}`,
      'skills',
      `Toolkit \u00b7 ${g.items.length} tools`,
      g.group,
      '',
      `<p class="story">Where each tool shows up, going by what the project READMEs list.</p>
      <ul class="used">${g.items
        .map((sk) => {
          const used = projects.filter((p) => p.uses?.includes(sk))
          return `<li><b>${esc(sk)}</b>${used.length ? `<span>${used.map((p) => esc(p.name)).join(', ')}</span>` : ''}</li>`
        })
        .join('')}</ul>`,
      `skills-${(gi + skills.length - 1) % skills.length}`,
      `skills-${(gi + 1) % skills.length}`,
    ),
  )
  return [...winCards, ...workCards, ...skillCards].join('\n')
}

// Thumb-reach bar for phones (doubles as the progress indicator) and the chapter menu it opens.
const bar = () => `<nav class="bar" aria-label="Chapter controls">
  <button type="button" class="bar-b" data-step="-1" aria-label="Previous chapter"><span aria-hidden="true">\u2191</span></button>
  <button type="button" class="bar-mid" aria-haspopup="dialog" aria-controls="menu"><span class="bar-n">01 / ${String(chapters.length).padStart(2, '0')}</span><span class="bar-l">${esc(chapters[0].label)}</span><span class="bar-wire" aria-hidden="true"><i></i></span></button>
  <button type="button" class="bar-b" data-step="1" aria-label="Next chapter"><span aria-hidden="true">\u2193</span></button>
</nav>`

const menu = () => `<dialog class="menu" id="menu" aria-label="Chapters and settings">
  <ol>${chapters.map((c, i) => `<li><a href="#${c.id}"><span>${String(i + 1).padStart(2, '0')}</span>${esc(c.label)}</a></li>`).join('')}</ol>
  <div class="feel">
    <button type="button" class="tog" id="tog-haptics" aria-pressed="true">Haptics</button>
    <button type="button" class="tog" id="tog-tilt" aria-pressed="false">Tilt to look around</button>
    <button type="button" class="tog shake-btn">Shake things up</button>
  </div>
  <button class="x" type="button" aria-label="Close" autofocus>\u00d7</button>
</dialog>`

export function renderApp() {
  return `<a class="skip" href="#main">Skip to content</a>
<div class="loader" id="loader" aria-hidden="true">
  <div class="loader-in">
    <p class="loader-num"><span id="loader-n">0</span></p>
    <div class="loader-wire"><b id="loader-bead"></b></div>
    <p class="loader-txt">Threading the wire</p>
  </div>
  <div class="loader-bars"><i></i><i></i><i></i><i></i><i></i></div>
</div>
<div class="wipe" aria-hidden="true"></div>
<div class="ticker" aria-hidden="true"></div>
<canvas id="gl" aria-hidden="true"></canvas>
<header class="nav">
  <a class="mark" href="#top" aria-label="${esc(profile.name)}, back to top"><span class="dot" aria-hidden="true"></span>${esc(profile.initials)}</a>
  <nav aria-label="Sections">
    <a href="#wins">Wins</a><a href="#govreason">Work</a><a href="#skills">Skills</a>
  </nav>
  <a class="btn small mag" href="#contact">Say hello</a>
</header>
<button class="feel-btn" type="button" aria-haspopup="dialog" aria-controls="menu">Menu</button>
<nav class="rail" aria-label="Chapters">
  ${chapters.map((c) => `<a href="#${c.id}" aria-label="${esc(c.label)}"><span>${esc(c.label)}</span></a>`).join('')}
  <i class="rail-bead" aria-hidden="true"></i>
</nav>
<main id="main">
${hero()}
${about()}
${wins()}
${project('govreason', 0)}
${project('govbench', 1)}
${project('geosick', 2)}
${project('plastivize', 3)}
${solo()}
${skillset()}
${contact()}
</main>
${bar()}
${menu()}
${cards()}
<div class="cursor" aria-hidden="true"></div>`
}

export function jsonLd() {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    url: profile.site + '/',
    email: 'mailto:' + profile.email,
    jobTitle: 'AI/ML student',
    address: { '@type': 'PostalAddress', addressLocality: 'Hyderabad', addressCountry: 'IN' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Malla Reddy University' },
    knowsAbout: skills.flatMap((g) => g.items),
    sameAs: [`https://github.com/${profile.github}`, profile.linkedin].filter(Boolean),
  })
}
