import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../components/common/Card'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import Alert from '../components/common/Alert'
import Loader from '../components/common/Loader'
import UploadBox from '../components/analyzer/UploadBox'
import AnalysisResult from '../components/analyzer/AnalysisResult'
import AnalysisHistory from '../components/analyzer/AnalysisHistory'
import { analyzeUpload, analyzeBuiltResume, getAnalyses, getAnalysis } from '../api/analysis.api'
import { getResumes } from '../api/resume.api'
import { getErrorMessage } from '../api/axios'
import { ROLES } from '../utils/constants'
import usePageTitle from '../hooks/usePageTitle'

export default function Analyzer() {
  usePageTitle('Resume Analyzer')
  const [mode, setMode] = useState('upload') // 'upload' | 'builder'
  const [file, setFile] = useState(null)
  const [resumes, setResumes] = useState([])
  const [resumeId, setResumeId] = useState('')
  const [targetRole, setTargetRole] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const resultRef = useRef(null)

  useEffect(() => {
    getAnalyses()
      .then((res) => setHistory(res.data.analyses))
      .catch(() => {})

    getResumes()
      .then((res) => {
        setResumes(res.data.resumes)
        if (res.data.resumes[0]) setResumeId(res.data.resumes[0]._id)
      })
      .catch(() => {})
  }, [])

  const showResult = (analysis) => {
    setResult(analysis)
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  const handleAnalyze = async (e) => {
    e.preventDefault()
    setError('')

    if (!targetRole.trim()) return setError('Enter the role you are applying for')
    if (mode === 'upload' && !file) return setError('Choose a PDF or DOCX file first')
    if (mode === 'builder' && !resumeId) return setError('Select a resume')

    setLoading(true)
    try {
      const role = targetRole.trim()
      const res =
        mode === 'upload' ? await analyzeUpload(file, role) : await analyzeBuiltResume(resumeId, role)

      const a = res.data.analysis
      showResult(a)
      setHistory((h) => [
        {
          _id: a._id,
          source: a.source,
          fileName: a.fileName,
          targetRole: a.targetRole,
          overallScore: a.overallScore,
          createdAt: a.createdAt,
        },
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
      const res = await getAnalysis(id)
      showResult(res.data.analysis)
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const tabClass = (active) =>
    `rounded-lg px-4 py-2 text-sm font-medium transition ${
      active ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50'
    }`

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Resume Analyzer</h1>
      <p className="mt-1 text-gray-600">
        Pick a resume, tell us the role you want, and get a score with specific improvements.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <form onSubmit={handleAnalyze} className="space-y-4">
              <div className="flex gap-2">
                <button type="button" onClick={() => setMode('upload')} className={tabClass(mode === 'upload')}>
                  Upload a file
                </button>
                <button type="button" onClick={() => setMode('builder')} className={tabClass(mode === 'builder')}>
                  Use a resume I built
                </button>
              </div>

              {mode === 'upload' ? (
                <UploadBox file={file} onFile={setFile} onError={setError} />
              ) : resumes.length === 0 ? (
                <p className="text-sm text-gray-600">
                  You have not built a resume yet.{' '}
                  <Link to="/resumes" className="text-indigo-600 hover:underline">
                    Create one
                  </Link>
                  .
                </p>
              ) : (
                <div>
                  <label htmlFor="resumeSelect" className="mb-1 block text-sm font-medium text-gray-700">
                    Resume
                  </label>
                  <select
                    id="resumeSelect"
                    value={resumeId}
                    onChange={(e) => setResumeId(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {resumes.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.title || 'Untitled Resume'}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <Input
                label="Target role"
                list="role-options"
                placeholder="e.g. MERN Developer"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
              />
              <datalist id="role-options">
                {ROLES.map((r) => (
                  <option key={r} value={r} />
                ))}
              </datalist>

              <Alert type="error">{error}</Alert>

              <Button type="submit" loading={loading} className="w-full sm:w-auto">
                Analyze resume
              </Button>
            </form>
          </Card>

          {loading && <Loader text="Analyzing your resume... this can take up to 20 seconds." />}

          <div ref={resultRef}>{result && !loading && <AnalysisResult analysis={result} />}</div>
        </div>

        <div>
          <AnalysisHistory items={history} activeId={result?._id} onSelect={openHistoryItem} />
        </div>
      </div>
    </div>
  )
}