import atsClassic from './ats-classic.html.js'
import modern from './modern.html.js'
import minimal from './minimal.html.js'
import profile from './profile.html.js'

export const TEMPLATES = {
  1: { id: 1, name: 'Classic Blue', hasPhoto: false, render: atsClassic },
  2: { id: 2, name: 'Formal Serif', hasPhoto: false, render: modern },
  3: { id: 3, name: 'Centered Serif', hasPhoto: false, render: minimal },
  4: { id: 4, name: 'Profile (with photo)', hasPhoto: true, render: profile },
}

export const listTemplates = () =>
  Object.values(TEMPLATES).map(({ id, name, hasPhoto }) => ({ id, name, hasPhoto }))

export const renderResumeHtml = (resume) => {
  const t = TEMPLATES[resume.templateId] || TEMPLATES[1]
  return t.render(resume)
}