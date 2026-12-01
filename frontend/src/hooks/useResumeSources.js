import { useEffect, useState } from 'react'
import { getResumes } from '../api/resume.api'
import { getAnalyses } from '../api/analysis.api'

// source looks like "resume:ID" (built) or "analysis:ID" (uploaded file)
export default function useResumeSources(preset = '') {
  const [resumes, setResumes] = useState([])
  const [uploaded, setUploaded] = useState([])
  const [source, setSource] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getResumes().catch(() => null), getAnalyses().catch(() => null)])
      .then(([r, a]) => {
        const built = r?.data.resumes || []
        const files = (a?.data.analyses || []).filter((x) => x.source === 'upload')
        setResumes(built)
        setUploaded(files)

        if (preset) setSource(preset)
        else if (built[0]) setSource(`resume:${built[0]._id}`)
        else if (files[0]) setSource(`analysis:${files[0]._id}`)
      })
      .finally(() => setLoading(false))
  }, [preset])

  return { resumes, uploaded, source, setSource, loading }
}