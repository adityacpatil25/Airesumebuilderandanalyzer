import { contactLines, nameBlock, renderBody, wrapDocument } from './shared.js'

const css = `
.page { font-family: 'Times New Roman', Times, 'Liberation Serif', serif; }
.header { text-align: center; margin-bottom: .65em; }
h1 { font-size: 1.9em; font-weight: normal; letter-spacing: .06em; line-height: 1.15; }
.jobtitle { font-style: italic; margin-top: .15em; }
.contact { font-size: .9em; margin-top: .3em; }
h2 { color: #333; border-bottom: 1px solid #777; padding-bottom: .1em; }
a { color: #333; }
`

const ORDER = ['summary', 'experience', 'education', 'projects', 'skills', 'extras', 'languages']

export default (r) => {
  const p = r.personalInfo || {}
  const header = `<div class="header">${nameBlock(p)}<div class="contact">${contactLines(p, 3)}</div></div>`
  return wrapDocument({ css, header, body: renderBody(r, ORDER), fs: 10.5 })
}