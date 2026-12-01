import Card from '../common/Card'

export default function AnalysisHistory({ items, activeId, onSelect }) {
  return (
    <Card title="Past analyses">
      {items.length === 0 ? (
        <p className="text-sm text-gray-500">Nothing yet. Your analyses will show up here.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((a) => (
            <li key={a._id}>
              <button
                type="button"
                onClick={() => onSelect(a._id)}
                className={`w-full rounded-lg border px-3 py-2 text-left text-sm transition ${
                  activeId === a._id ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium text-gray-900">
                    {a.source === 'upload' ? a.fileName || 'Uploaded file' : 'Resume built in the app'}
                  </span>
                  <span className="font-semibold text-indigo-600">{a.overallScore}</span>
                </div>
                <div className="mt-0.5 text-xs text-gray-500">
                  {a.targetRole} · {new Date(a.createdAt).toLocaleDateString()}
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}