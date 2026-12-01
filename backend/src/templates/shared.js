export const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const clean = (v) => String(v ?? '').trim()
const arr = (v) => (Array.isArray(v) ? v.map(clean).filter(Boolean) : [])
const chunk = (list, n) => {
  const out = []
  for (let i = 0; i < list.length; i += n) out.push(list.slice(i, i + n))
  return out
}

// ---------- links ----------
export const safeUrl = (u) => {
  const s = clean(u)
  if (!s) return ''
  try {
    const url = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`)
    return ['http:', 'https:'].includes(url.protocol) ? url.href : ''
  } catch {
    return ''
  }
}

const shortUrl = (href) => href.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')

// Shows the real address as text, so ATS can read it
const link = (u) => {
  const href = safeUrl(u)
  return href ? `<a href="${esc(href)}">${esc(shortUrl(href))}</a>` : ''
}

// Photo: https only. In production only Cloudinary is accepted.
export const safePhotoUrl = (u) => {
  const href = safeUrl(u)
  if (!href.startsWith('https://')) return ''
  const host = new URL(href).hostname
  return host === 'res.cloudinary.com' || process.env.NODE_ENV !== 'production' ? href : ''
}

// ---------- header helpers ----------
export const contactItems = (p = {}) => {
  const items = []
  if (clean(p.phone)) items.push(esc(clean(p.phone)))
  if (clean(p.email)) {
    const e = clean(p.email)
    items.push(`<a href="mailto:${esc(e)}">${esc(e)}</a>`)
  }
  if (clean(p.location)) items.push(esc(clean(p.location)))
  ;[p.linkedin, p.github, p.portfolio].forEach((u) => {
    const l = link(u)
    if (l) items.push(l)
  })
  return items
}

export const contactLines = (p, perLine = 3) =>
  chunk(contactItems(p), perLine)
    .map((c) => `<div>${c.join('<span class="sep"> | </span>')}</div>`)
    .join('')

export const nameBlock = (p = {}) =>
  `<h1>${esc(clean(p.fullName) || 'Your Name')}</h1>` +
  (clean(p.jobTitle) ? `<div class="jobtitle">${esc(clean(p.jobTitle))}</div>` : '')

// ---------- sections ----------
const section = (title, body) => (body ? `<section><h2>${title}</h2>${body}</section>` : '')
const bullets = (items) =>
  items.length ? `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : ''
const entry = (titleHtml, date, bodyHtml) =>
  `<div class="entry"><div class="row"><span class="t">${titleHtml}</span>` +
  `${date ? `<span class="d">${esc(date)}</span>` : ''}</div>${bodyHtml}</div>`

// A skill written as "Languages: JavaScript, SQL" becomes a labelled line
const GROUPED = /^[^:]{1,40}:/
const skillsHtml = (skills) => {
  const list = arr(skills)
  const lines = list
    .filter((s) => GROUPED.test(s))
    .map((s) => {
      const i = s.indexOf(':')
      return `<div class="skill-line"><b>${esc(s.slice(0, i).trim())}:</b> ${esc(s.slice(i + 1).trim())}</div>`
    })
  const plain = list.filter((s) => !GROUPED.test(s))
  if (plain.length) lines.push(`<div class="skill-line">${esc(plain.join(', '))}</div>`)
  return lines.join('')
}

const experienceHtml = (r) => {
  const toJob = (e, bulletList) => ({
    role: clean(e?.role),
    company: clean(e?.company),
    date: clean(e?.duration),
    bullets: bulletList,
  })
  const jobs = (Array.isArray(r.experience) ? r.experience : []).map((e) =>
    toJob(e, arr(e?.responsibilities))
  )
  const interns = (Array.isArray(r.internships) ? r.internships : []).map((e) =>
    toJob(e, clean(e?.description) ? [clean(e.description)] : [])
  )
  return [...jobs, ...interns]
    .filter((j) => j.role || j.company)
    .map((j) => {
      const title = [j.role ? `<b>${esc(j.role)}</b>` : '', j.company ? esc(j.company) : '']
        .filter(Boolean)
        .join(' — ')
      return entry(title, j.date, bullets(j.bullets))
    })
    .join('')
}

const projectsHtml = (projects) =>
  (Array.isArray(projects) ? projects : [])
    .filter((p) => clean(p?.name))
    .map((p) => {
      const links = [link(p.github), link(p.liveDemo)].filter(Boolean)
      const title =
        `<b>${esc(clean(p.name))}</b>` +
        (links.length ? ` <span class="links">| ${links.join(' | ')}</span>` : '')
      const tech = arr(p.technologies)
      const lines = String(p.description ?? '').split(/\n+/).map(clean).filter(Boolean)
      return entry(
        title,
        '',
        (tech.length ? `<div class="tech">${esc(tech.join(', '))}</div>` : '') + bullets(lines)
      )
    })
    .join('')

const educationHtml = (list) =>
  (Array.isArray(list) ? list : [])
    .filter((e) => clean(e?.degree) || clean(e?.college))
    .map((e) => {
      const main = [clean(e.degree) ? `<b>${esc(clean(e.degree))}</b>` : '', clean(e.college) ? esc(clean(e.college)) : '']
        .filter(Boolean)
        .join(' — ')
      const cgpa = clean(e.cgpa) ? ` (CGPA: ${esc(clean(e.cgpa))})` : ''
      const years = [e.startYear, e.endYear].map(clean).filter(Boolean).join(' – ')
      return entry(main + cgpa, years, '')
    })
    .join('')

const languagesHtml = (r) =>
  [
    ['Languages', arr(r.languages)],
    ['Interests', arr(r.interests)],
  ]
    .filter(([, v]) => v.length)
    .map(([k, v]) => `<div class="skill-line"><b>${k}:</b> ${esc(v.join(', '))}</div>`)
    .join('')

const DEFAULT_ORDER = ['summary', 'skills', 'experience', 'projects', 'education', 'extras', 'languages']

export const renderBody = (r, order = DEFAULT_ORDER) => {
  const parts = {
    summary: section('Summary', clean(r.summary) ? `<p class="summary">${esc(clean(r.summary))}</p>` : ''),
    skills: section('Skills', skillsHtml(r.skills)),
    experience: section('Experience', experienceHtml(r)),
    projects: section('Projects', projectsHtml(r.projects)),
    education: section('Education', educationHtml(r.education)),
    extras: section(
      'Certifications &amp; Achievements',
      bullets([...arr(r.certifications), ...arr(r.achievements)])
    ),
    languages: section('Languages &amp; Interests', languagesHtml(r)),
  }
  return order.map((k) => parts[k] || '').join('')
}

// ---------- page ----------
// Everything is sized in "em", so changing --fs shrinks the whole page evenly
const baseCss = `
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: #fff; }
.page { width: 210mm; height: 296mm; overflow: hidden; padding: 11mm 13mm;
  font-size: var(--fs, 10pt); line-height: 1.3; color: #111; }
h2 { font-size: 1.05em; text-transform: uppercase; letter-spacing: .03em; margin: .75em 0 .35em; }
ul { margin-left: 1.25em; list-style: disc; }
li { margin: .1em 0; }
.row { display: flex; justify-content: space-between; align-items: baseline; gap: 1em; }
.d { white-space: nowrap; font-style: italic; }
.entry { margin-bottom: .45em; }
.tech { font-style: italic; margin: .05em 0; }
.links { font-weight: normal; font-size: .95em; }
.skill-line { margin: .1em 0; }
a { color: inherit; text-decoration: underline; }
`

const fitScript = `(function(){var p=document.querySelector('.page'),c=document.querySelector('.content');if(!p||!c)return;var s=getComputedStyle(p),a=p.clientHeight-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom),f=parseFloat(p.style.getPropertyValue('--fs'))||10;while(c.getBoundingClientRect().height>a&&f-0.25>=9){f-=0.25;p.style.setProperty('--fs',f+'pt');}var ok=c.getBoundingClientRect().height<=a;try{window.parent.postMessage({resumeFit:ok},'*');}catch(e){}})();`

export const wrapDocument = ({ css, header, body, fs = 10 }) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Resume</title>
<style>${baseCss}${css}</style></head>
<body><div class="page" style="--fs:${fs}pt"><div class="content">${header}${body}</div></div>
<script>${fitScript}</script></body></html>`