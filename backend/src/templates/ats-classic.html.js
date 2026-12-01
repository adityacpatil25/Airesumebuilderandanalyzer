import { contactLines, nameBlock, renderBody, wrapDocument } from './shared.js'

const css = `
.page { font-family: Arial, Helvetica, sans-serif; }
.header { border-bottom: 2px solid #1f4e8c; padding-bottom: .6em; margin-bottom: .6em; }
h1 { color: #1f4e8c; font-size: 1.8em; line-height: 1.15; }
.jobtitle { font-size: 1.05em; margin-top: .15em; }
.contact { font-size: .9em; margin-top: .35em; }
h2 { color: #1f4e8c; border-bottom: 1px solid #9bb4d1; padding-bottom: .1em; }
a { color: #1f4e8c; }
`

export default (r) => {
  const p = r.personalInfo || {}
  const header = `<div class="header">${nameBlock(p)}<div class="contact">${contactLines(p, 3)}</div></div>`
  return wrapDocument({ css, header, body: renderBody(r), fs: 10 })
}