import Card from '../common/Card'
import ScoreBar from '../common/ScoreBar'
import ScoreCircle from './ScoreCircle'
import { BREAKDOWN_LABELS } from '../../utils/constants'
import { Link } from 'react-router-dom'

const Chip = ({ children, tone = 'gray' }) => {
  const tones = {
    gray: 'bg-gray-100 text-gray-700',
    amber: 'bg-amber-50 text-amber-700',
    indigo: 'bg-indigo-50 text-indigo-700',
  }
  return <span className={`rounded-full px-3 py-1 text-sm ${tones[tone]}`}>{children}</span>
}

export default function AnalysisResult({ analysis }) {
  const {
    overallScore,
    breakdown = {},
    targetRole,
    source,
    fileName,
    missingSections = [],
    strengths = [],
    weakStatements = [],
    missingKeywords = [],
    suggestions = [],
  } = analysis

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center gap-5">
          <ScoreCircle score={overallScore} />
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Resume Score</h2>
            <p className="text-sm text-gray-600">
              For <span className="font-medium">{targetRole}</span> ·{' '}
              {source === 'upload' ? fileName || 'Uploaded file' : 'Resume built in the app'}
            </p>
            <p className="mt-2 max-w-md text-xs text-gray-500">
              This is an AI-estimated practice score to help you improve your resume. It is not the result of a
              real ATS.
            </p>
          </div>
        </div>
      </Card>

      <Card title="Score breakdown">
        <div className="grid gap-4 sm:grid-cols-2">
          {Object.entries(BREAKDOWN_LABELS).map(([key, label]) => (
            <ScoreBar key={key} label={label} value={breakdown[key] ?? 0} />
          ))}
        </div>
      </Card>

      <Card title="Missing sections">
        {missingSections.length ? (
          <div className="flex flex-wrap gap-2">
            {missingSections.map((s) => (
              <Chip key={s} tone="amber">
                {s}
              </Chip>
            ))}
          </div>
        ) : (
          <p className="text-sm text-green-700">All main sections are present.</p>
        )}
      </Card>

      {strengths.length > 0 && (
        <Card title="Strengths">
          <ul className="space-y-1 text-sm text-gray-700">
            {strengths.map((s) => (
              <li key={s}>✅ {s}</li>
            ))}
          </ul>
        </Card>
      )}

      {weakStatements.length > 0 && (
        <Card title="Statements to improve">
          <div className="space-y-4">
            {weakStatements.map((w, i) => (
              <div key={w._id || i} className="space-y-2 text-sm">
                <div className="rounded-lg bg-red-50 p-3 text-gray-700">
                  <span className="mb-1 block text-xs font-semibold uppercase text-red-600">Before</span>
                  {w.original}
                </div>
                <div className="rounded-lg bg-green-50 p-3 text-gray-700">
                  <span className="mb-1 block text-xs font-semibold uppercase text-green-700">Suggested</span>
                  {w.suggestion}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {missingKeywords.length > 0 && (
        <Card title={`Keywords to consider for ${targetRole}`}>
          <div className="flex flex-wrap gap-2">
            {missingKeywords.map((k) => (
              <Chip key={k} tone="indigo">
                {k}
              </Chip>
            ))}
          </div>
          <p className="mt-3 text-xs text-gray-500">Only add a keyword if you really have that skill.</p>
        </Card>
      )}

      {suggestions.length > 0 && (
        <Card title="Suggestions">
          <ol className="list-decimal space-y-2 pl-5 text-sm text-gray-700">
            {suggestions.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </Card>
      )}
            <Card>
        <p className="mb-3 text-sm text-gray-600">Next, see how this resume matches a specific job.</p>
        <Link
          to="/job-match"
          state={source === 'upload' ? { analysisId: analysis._id } : { resumeId: analysis.resume }}
          className="inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Match with a job →
                <Card>
        <p className="mb-3 text-sm text-gray-600">What next?</p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/job-match"
            state={source === 'upload' ? { analysisId: analysis._id } : { resumeId: analysis.resume }}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Match with a job →
          </Link>
          <Link
            to="/interview/new"
            state={source === 'upload' ? { analysisId: analysis._id } : { resumeId: analysis.resume }}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Practice interview →
          </Link>
        </div>
      </Card>
        </Link>
      </Card>
    </div>
  )
}