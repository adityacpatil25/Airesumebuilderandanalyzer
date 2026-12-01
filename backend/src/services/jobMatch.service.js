import { askLLMJson } from './ai.service.js'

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

const cleanList = (arr, max) =>
  (Array.isArray(arr) ? arr : [])
    .filter((x) => x && typeof x.skill === 'string' && x.skill.trim())
    .slice(0, max)
    .map((x) => ({
      skill: x.skill.trim(),
      importance: x.importance === 'nice' ? 'nice' : 'must',
      evidence: typeof x.evidence === 'string' ? x.evidence.trim() : '',
    }))

export const matchResumeToJob = async (resume, jobText) => {
  const prompt = `Compare this resume with the job description.

JOB DESCRIPTION:
${jobText.slice(0, 5000)}

RESUME:
${resumeToText(resume)}

Return JSON only, in exactly this shape:
{
  "jobTitle": "title of the job",
  "matched": [{ "skill": "React", "importance": "must", "evidence": "short quote or note from the resume" }],
  "missing": [{ "skill": "Docker", "importance": "nice", "evidence": "" }],
  "suggestions": ["..."]
}

Rules:
- First extract the concrete requirements from the job description (technologies, tools, skills, qualifications). Max 20 in total.
- "importance" is "must" if the JD says required/must/essential or lists it as core, otherwise "nice".
- Put a requirement in "matched" ONLY if the resume clearly shows it. "evidence" must point to something actually in the resume.
- Everything else goes in "missing" with empty evidence. Do not guess or give the benefit of the doubt.
- "suggestions": max 5 short, specific tips to improve this resume for this job, without inventing experience.`

  const ai = await askLLMJson({
    system: 'You are a precise technical recruiter. You respond only with valid JSON.',
    prompt,
    maxTokens: 3000,
  })

  const matched = cleanList(ai.matched, 20)
  const missing = cleanList(ai.missing, 20)

  // Percentage calculated in code: "must" counts double
  const weight = (r) => (r.importance === 'must' ? 2 : 1)
  const total = [...matched, ...missing].reduce((s, r) => s + weight(r), 0)
  const got = matched.reduce((s, r) => s + weight(r), 0)
  const matchPercentage = total ? Math.round((got / total) * 100) : 0

  return {
    title: typeof ai.jobTitle === 'string' ? ai.jobTitle.trim() : '',
    matchPercentage,
    matched,
    missing,
    suggestions: (Array.isArray(ai.suggestions) ? ai.suggestions : [])
      .filter((s) => typeof s === 'string' && s.trim())
      .slice(0, 5),
  }
}