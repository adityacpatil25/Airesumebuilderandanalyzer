import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Alert from '../../components/common/Alert'
import Loader from '../../components/common/Loader'
import ResumeSourceSelect from '../../components/common/ResumeSourceSelect'
import useResumeSources from '../../hooks/useResumeSources'
import { startInterview, getInterviews } from '../../api/interview.api'
import { getErrorMessage } from '../../api/axios'
import { ROLES } from '../../utils/constants'
import usePageTitle from '../../hooks/usePageTitle'

export default function InterviewSetup() {
  usePageTitle('Mock Interview')
  const navigate = useNavigate()
  const location = useLocation()

  // the Analyzer can send us here with a resume already chosen
  const [preset] = useState(() => {
    const s = location.state
    if (s?.analysisId) return `analysis:${s.analysisId}`
    if (s?.resumeId) return `resume:${s.resumeId}`
    return ''
  })

  const { resumes, uploaded, source, setSource, loading: loadingLists } = useResumeSources(preset)
  const [role, setRole] = useState('')
  const [count, setCount] = useState('5')
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')
  const [past, setPast] = useState([])

  useEffect(() => {
    getInterviews()
      .then((res) => setPast(res.data.interviews))
      .catch(() => {})
  }, [])

  const handleStart = async (e) => {
    e.preventDefault()
    setError('')

    if (!source) return setError('Select a resume first')
    if (!role.trim()) return setError('Enter the role you are interviewing for')

    const [kind, id] = source.split(':')
    const payload = { role: role.trim(), totalQuestions: Number(count) }
    payload[kind === 'analysis' ? 'analysisId' : 'resumeId'] = id

    setStarting(true)
    try {
      const res = await startInterview(payload)
      navigate(`/interview/${res.data.interviewId}`)
    } catch (err) {
      setError(getErrorMessage(err))
      setStarting(false)
    }
  }

  const noResumes = !loadingLists && resumes.length === 0 && uploaded.length === 0

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Mock Interview</h1>
      <p className="mt-1 text-gray-600">
        Practice with questions based on your resume. The AI follows up on what you say and gives feedback on
        every answer.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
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
              <form onSubmit={handleStart} className="space-y-4">
                <ResumeSourceSelect resumes={resumes} uploaded={uploaded} value={source} onChange={setSource} />

                <Input
                  label="Role you are interviewing for"
                  list="interview-roles"
                  placeholder="e.g. MERN Developer"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                />
                <datalist id="interview-roles">
                  {ROLES.map((r) => (
                    <option key={r} value={r} />
                  ))}
                </datalist>

                <div>
                  <label htmlFor="count" className="mb-1 block text-sm font-medium text-gray-700">
                    Number of questions
                  </label>
                  <select
                    id="count"
                    value={count}
                    onChange={(e) => setCount(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="5">5 questions (about 10 minutes)</option>
                    <option value="8">8 questions (about 15 minutes)</option>
                    <option value="10">10 questions (about 20 minutes)</option>
                  </select>
                </div>

                <Alert type="error">{error}</Alert>

                <Button type="submit" loading={starting}>
                  Start interview
                </Button>
              </form>
            )}
          </Card>
        </div>

        <div>
          <Card title="Past interviews">
            {past.length === 0 ? (
              <p className="text-sm text-gray-500">Nothing yet.</p>
            ) : (
              <ul className="space-y-2">
                {past.map((p) => (
                  <li key={p._id} className="rounded-lg border border-gray-200 p-3 text-sm">
                    <div className="font-medium text-gray-900">{p.role}</div>
                    <div className="mt-0.5 text-xs text-gray-500">
                      {new Date(p.createdAt).toLocaleDateString()} · {p.totalQuestions} questions
                      {p.report?.overallScore != null && ` · ${p.report.overallScore}%`}
                    </div>
                    <Link
                      to={p.status === 'completed' ? `/interview/${p._id}/result` : `/interview/${p._id}`}
                      className="mt-1 inline-block text-indigo-600 hover:underline"
                    >
                      {p.status === 'completed' ? 'View report' : 'Continue'}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}