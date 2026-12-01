import { contactLines, esc, nameBlock, renderBody, safePhotoUrl, wrapDocument } from './shared.js'

const css = `
.page { font-family: Arial, Helvetica, sans-serif; }
.header { display: flex; align-items: center; gap: 1.2em; border-bottom: 2px solid #1f4e8c; padding-bottom: .65em; margin-bottom: .6em; }
.identity { flex: 1; }
.photo { width: 5.5em; height: 5.5em; border-radius: 50%; object-fit: cover; }
h1 { color: #1f4e8c; font-size: 1.8em; line-height: 1.15; }
.jobtitle { font-size: 1.05em; margin-top: .15em; }
.contact { font-size: .9em; margin-top: .35em; }
h2 { color: #1f4e8c; border-bottom: 1px solid #9bb4d1; padding-bottom: .1em; }
a { color: #1f4e8c; }
`

export default (r) => {
  const p = r.personalInfo || {}
  const photoUrl = safePhotoUrl(p.photoUrl)
  const photo = photoUrl ? `<img class="photo" src="${esc(photoUrl)}" alt="Profile photo">` : ''
  const identity = `<div class="identity">${nameBlock(p)}<div class="contact">${contactLines(p, 3)}</div></div>`
  const header = `<div class="header">${identity}${photo}</div>`
  return wrapDocument({ css, header, body: renderBody(r), fs: 10 })
}