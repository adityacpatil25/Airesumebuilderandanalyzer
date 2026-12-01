const Metric = ({ label, value }) =>
  typeof value === 'number' ? (
    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
      {label} {value}/10
    </span>
  ) : null

export default function EvaluationCard({ evaluation }) {
  if (!evaluation) return null
  const { score = 0, relevance, technical, communication, feedback, tip } = evaluation

  const tone =
    score >= 8 ? 'bg-green-50 text-green-700' : score >= 5 ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${tone}`}>Score {score}/10</span>
        <Metric label="Relevance" value={relevance} />
        <Metric label="Technical" value={technical} />
        <Metric label="Communication" value={communication} />
      </div>
      {feedback && <p className="mt-3 text-gray-700">{feedback}</p>}
      {tip && (
        <p className="mt-2 text-gray-600">
          <span className="font-medium text-indigo-700">Tip: </span>
          {tip}
        </p>
      )}
    </div>
  )
}