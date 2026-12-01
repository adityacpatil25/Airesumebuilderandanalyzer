export const uid = () => Math.random().toString(36).slice(2, 10)

// Repeated items get a temporary id so React can track them (never saved to the database)
const addIds = (list = []) => list.map((item) => ({ ...item, tempId: uid() }))

export const withTempIds = (resume) => ({
  ...resume,
  personalInfo: resume.personalInfo || {},
  experience: addIds(resume.experience),
  projects: addIds(resume.projects),
  education: addIds(resume.education),
})

// Remove fields the server controls, and the temporary ids
export const cleanForSave = (resume) => {
  // eslint-disable-next-line no-unused-vars
  const { _id, user, createdAt, updatedAt, __v, ...rest } = resume
  return JSON.parse(JSON.stringify(rest, (key, val) => (key === 'tempId' ? undefined : val)))
}

export const newExperience = () => ({
  tempId: uid(),
  company: '',
  role: '',
  duration: '',
  responsibilities: [],
})

export const newProject = () => ({
  tempId: uid(),
  name: '',
  description: '',
  technologies: [],
  github: '',
  liveDemo: '',
})

export const newEducation = () => ({
  tempId: uid(),
  degree: '',
  college: '',
  cgpa: '',
  startYear: '',
  endYear: '',
})