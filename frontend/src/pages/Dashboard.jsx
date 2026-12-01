import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Card from '../components/common/Card'
import CardSkeleton from '../components/common/CardSkeleton'
import useAuth from '../hooks/useAuth'
import usePageTitle from '../hooks/usePageTitle'
import { getResumes } from '../api/resume.api'
import { getAnalyses } from '../api/analysis.api'
import { getInterviews } from '../api/interview.api'

const ACTIONS = [
  { title: 'Resume Builder', text: 'Create a resume and pick from 4 one-page templates.', to: '/resumes' },
  { title: 'Resume Analyzer', text: 'Upload a PDF/DOCX and get a score with suggestions.', to: '/analyzer' },
  { title: 'Job Match', text: 'Paste a job description and see matched and missing skills.', to: '/job-match' },
  { title: 'Mock Interview', text: 'Practice with adaptive AI questions and get a report.', to: '/interview/new' },
]

function Recent({ title, items, empty, to, linkText }) {
  return (
    <Card title={title}>
      {items.length === 0 ? (
        <p className="text-sm text-gray-500">
          {empty}{' '}
          <Link to={to} className="text-indigo-600 hover:underline">
            {linkText}
          </Link>
        </p>
      ) : (
        <ul className="space-y-2">
          {items.map((it) => (
            <li key={it.key} className="flex items-center justify-between gap-2 text-sm">
              <Link to={it.to} className="truncate text-gray-800 hover:text-indigo-600">
                {it.label}
              </Link>
              <span className="shrink-0 text-xs text-gray-500">{it.meta}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  usePageTitle('Dashboard')
  const [data, setData] = useState(null)

  useEffect(() => {
    Promise.all([getResumes().catch(() => null), getAnalyses().catch(() => null), getInterviews().catch(() => null)]).then(
      ([r, a, i]) =>
        setData({
          resumes: r?.data.resumes || [],
          analyses: a?.data.analyses || [],
          interviews: i?.data.interviews || [],
        })
    )
  }, [])

  const date = (d) => new Date(d).toLocaleDateString()

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Welcome, {user?.name}</h1>
      <p className="mt-1 text-gray-600">Pick up where you left off, or start something new.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {ACTIONS.map((f) => (
          <Link key={f.to} to={f.to}>
            <Card title={f.title} className="h-full transition hover:ring-indigo-300">
              <p className="text-sm text-gray-600">{f.text}</p>
              <span className="mt-3 inline-block text-sm font-medium text-indigo-600">Open →</span>
            </Card>
          </Link>
        ))}
      </div>

      <h2 className="mb-3 mt-10 text-lg font-semibold text-gray-900">Recent activity</h2>
      {!data ? (
        <CardSkeleton />
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          <Recent
            title={`Resumes (${data.resumes.length})`}
            empty="No resumes yet."
            to="/resumes"
            linkText="Create one"
            items={data.resumes.slice(0, 3).map((r) => ({
              key: r._id,
              label: r.title || 'Untitled Resume',
              meta: date(r.updatedAt),
              to: `/resumes/${r._id}/edit`,
            }))}
          />
          <Recent
            title={`Analyses (${data.analyses.length})`}
            empty="No analyses yet."
            to="/analyzer"
            linkText="Analyze a resume"
            items={data.analyses.slice(0, 3).map((a) => ({
              key: a._id,
              label: a.source === 'upload' ? a.fileName || 'Uploaded file' : 'Resume built in the app',
              meta: `${a.overallScore}/100`,
              to: '/analyzer',
            }))}
          />
          <Recent
            title={`Interviews (${data.interviews.length})`}
            empty="No interviews yet."
            to="/interview/new"
            linkText="Start one"
            items={data.interviews.slice(0, 3).map((iv) => ({
              key: iv._id,
              label: iv.role,
              meta: iv.status === 'completed' ? date(iv.createdAt) : 'In progress',
              to: iv.status === 'completed' ? `/interview/${iv._id}/result` : `/interview/${iv._id}`,
            }))}
          />
        </div>
      )}
    </div>
  )
}