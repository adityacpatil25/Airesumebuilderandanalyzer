import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Card from '../components/common/Card'
import Button from '../components/common/Button'
import TextArea from '../components/common/TextArea'
import Alert from '../components/common/Alert'
import Loader from '../components/common/Loader'
import MatchResult from '../components/job/MatchResult'
import MatchHistory from '../components/job/MatchHistory'
import { analyzeJob, getMatches, getMatch } from '../api/job.api'
import { getResumes } from '../api/resume.api'
import { getAnalyses } from '../api/analysis.api'
import { getErrorMessage } from '../api/axios'
import usePageTitle from '../hooks/usePageTitle'

const MIN_CHARS = 50
const MAX_CHARS = 5000

export default function JobMatch() {
    usePageTitle('Job Match')
  const location = useLocation()

  // the Analyzer can send us here with a resume already chosen
  const [preset] = useState(() => {
    const s = location.state
    if (s?.analysisId) return `analysis:${s.analysisId}`
    if (s?.resumeId) return `resume:${s.resumeId}`
    return ''
  })

  const [resumes, setResumes] = useState([])
  const [uploaded, setUploaded] = useState([])
  const [source, setSource] = useState('') // "resume:ID" or "analysis:ID"
  const [jd, setJd] = useState('')
  const [loadingLists, setLoadingLists] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const resultRef = useRef(null)

  useEffect(() => {
    getMatches()
      .then((res) => setHistory(res.data.matches))
      .catch(() => {})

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
      .finally(() => setLoadingLists(false))
  }, [preset])

  const showResult = (match) => {
    setResult(match)
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!source) return setError('Select a resume first')
    if (jd.trim().length < MIN_CHARS) {
      return setError(`Paste a longer job description (at least ${MIN_CHARS} characters)`)
    }

    const [kind, id] = source.split(':')
    const payload = { jobDescription: jd.trim() }
    payload[kind === 'analysis' ? 'analysisId' : 'resumeId'] = id

    setLoading(true)
    try {
      const res = await analyzeJob(payload)
      const m = res.data.match
      showResult(m)
      setHistory((h) => [
        { _id: m._id, title: m.title, matchPercentage: m.matchPercentage, createdAt: m.createdAt },
        ...h,
      ])
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const openHistoryItem = async (id) => {
    setError('')
    try {
      const res = await getMatch(id)
      showResult(res.data.match)
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const noResumes = !loadingLists && resumes.length === 0 && uploaded.length === 0

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Job Match</h1>
      <p className="mt-1 text-gray-600">
        Paste a job description to see which requirements your resume covers and which are missing.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            {loadingLists ? (
              <Loader />
            ) : noResumes ? (
              <p className="text-sm text-gray-600">
                You need a resume first.{' '}
                <Link to="/resumes" className="text-indigo-600 hover:underline">
                  Build one
                </Link>{' '}
                or{' '}
                <Link to="/analyzer" className="text-indigo-600 hover:underline">
                  upload a PDF/DOCX in the Analyzer
                </Link>
                .
              </p>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="resumeSource" className="mb-1 block text-sm font-medium text-gray-700">
                    Resume
                  </label>
                  <select
                    id="resumeSource"
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {resumes.length > 0 && (
                      <optgroup label="Built in the app">
                        {resumes.map((r) => (
                          <option key={r._id} value={`resume:${r._id}`}>
                            {r.title || 'Untitled Resume'}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {uploaded.length > 0 && (
                      <optgroup label="Uploaded files">
                        {uploaded.map((a) => (
                          <option key={a._id} value={`analysis:${a._id}`}>
                            {a.fileName || 'Uploaded file'} · {new Date(a.createdAt).toLocaleDateString()}
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                  <p className="mt-1 text-xs text-gray-500">
                    To use a new PDF/DOCX, analyze it once in the{' '}
                    <Link to="/analyzer" className="text-indigo-600 hover:underline">
                      Analyzer
                    </Link>{' '}
                    and it will appear here.
                  </p>
                </div>

                <TextArea
                  label="Job description"
                  rows={10}
                  maxLength={MAX_CHARS}
                  placeholder="Paste the full job description here, including the requirements and skills."
                  value={jd}
                  onChange={(e) => setJd(e.target.value)}
                  hint={`${jd.length}/${MAX_CHARS} characters`}
                />

                <Alert type="error">{error}</Alert>

                <Button type="submit" loading={loading}>
                  Check match
                </Button>
              </form>
            )}
          </Card>

          {loading && <Loader text="Comparing your resume with the job description... this can take up to 20 seconds." />}

          <div ref={resultRef}>{result && !loading && <MatchResult match={result} />}</div>
        </div>

        <div>
          <MatchHistory items={history} activeId={result?._id} onSelect={openHistoryItem} />
        </div>
      </div>
    </div>
  )
}