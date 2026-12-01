const resumeToText = (r) => {
    if (typeof r === 'string') return r.slice(0, 6000) // uploaded resume text
  const p = r.personalInfo || {}
 
  const lines = []

  lines.push(`Title: ${p.jobTitle || ''}`)
  lines.push(`Summary: ${r.summary || ''}`)
  lines.push(`Skills: ${(r.skills || []).join(', ')}`)
  ;(r.experience || []).forEach((e) => {
    lines.push(`Experience: ${e.role || ''} at ${e.company || ''}`)
    ;(e.responsibilities || []).forEach((x) => lines.push(`  * ${x}`))
  })
  ;(r.internships || []).forEach((e) =>
    lines.push(`Internship: ${e.role || ''} at ${e.company || ''}: ${e.description || ''}`)
  )
  ;(r.projects || []).forEach((pr) =>
    lines.push(`Project: ${pr.name || ''}: ${pr.description || ''} [${(pr.technologies || []).join(', ')}]`)
  )
  lines.push(`Certifications: ${(r.certifications || []).join('; ')}`)
  lines.push(`Achievements: ${(r.achievements || []).join('; ')}`)

  return lines.join('\n').slice(0, 6000)
}

export default resumeToText