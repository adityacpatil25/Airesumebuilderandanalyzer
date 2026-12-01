import Card from '../common/Card'
import ScoreCircle from '../analyzer/ScoreCircle'

const Badge = ({ importance }) => (
  <span
    className={`ml-2 rounded-full px-2 py-0.5 text-xs ${
      importance === 'must' ? 'bg-indigo-50 text-indigo-700' : 'bg-gray-100 text-gray-600'
    }`}
  >
    {importance === 'must' ? 'Must have' : 'Nice to have'}
  </span>
)

export default function MatchResult({ match }) {
  const { title, matchPercentage = 0, matched = [], missing = [], suggestions = [] } = match

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center gap-5">
          <ScoreCircle score={matchPercentage} suffix="%" caption="match" />
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{title || 'Job match'}</h2>
            <p className="mt-1 text-sm text-gray-600">
              {matched.length} of {matched.length + missing.length} requirements found in your resume
            </p>
            <p className="mt-2 max-w-md text-xs text-gray-500">
              This is a keyword and requirement matching indicator, not a prediction of getting hired. Must-have
              skills count double in the percentage.
            </p>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title={`✅ Matched (${matched.length})`}>
          {matched.length === 0 ? (
            <p className="text-sm text-gray-500">No requirements matched.</p>
          ) : (
            <ul className="space-y-3">
              {matched.map((m) => (
                <li key={m.skill} className="text-sm">
                  <span className="font-medium text-green-700">{m.skill}</span>
                  <Badge importance={m.importance} />
                  {m.evidence && <p className="mt-0.5 text-xs text-gray-500">{m.evidence}</p>}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title={`⚠️ Missing or weak (${missing.length})`}>
          {missing.length === 0 ? (
            <p className="text-sm text-green-700">Nothing missing. Your resume covers every requirement.</p>
          ) : (
            <ul className="space-y-3">
              {missing.map((m) => (
                <li key={m.skill} className="text-sm">
                  <span className="font-medium text-red-700">{m.skill}</span>
                  <Badge importance={m.importance} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {suggestions.length > 0 && (
        <Card title="How to improve your resume for this job">
          <ol className="list-decimal space-y-2 pl-5 text-sm text-gray-700">
            {suggestions.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <p className="mt-3 text-xs text-gray-500">Only add skills you really have.</p>
        </Card>
      )}
    </div>
  )
}