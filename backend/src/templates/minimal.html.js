import { contactLines, nameBlock, renderBody, wrapDocument } from './shared.js'

const css = `
.page { font-family: 'Times New Roman', Times, 'Liberation Serif', serif; }
.header { text-align: center; margin-bottom: .25em; }
h1 { font-size: 2em; text-transform: uppercase; letter-spacing: .04em; line-height: 1.15; }
.jobtitle { font-size: 1.05em; }
.contact { font-size: .95em; margin-top: .2em; }
h2 { color: #1f4e8c; border-bottom: 1px solid #1f4e8c; padding-bottom: .1em; }
a { color: #1f4e8c; }
`

const ORDER = ['summary', 'education', 'experience', 'projects', 'skills', 'extras', 'languages']

export default (r) => {
  const p = r.personalInfo || {}
  const header = `<div class="header">${nameBlock(p)}<div class="contact">${contactLines(p, 3)}</div></div>`
  return wrapDocument({ css, header, body: renderBody(r, ORDER), fs: 10.5 })
}