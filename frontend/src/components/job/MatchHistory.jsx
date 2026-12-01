import Card from '../common/Card'

export default function MatchHistory({ items, activeId, onSelect }) {
  return (
    <Card title="Past matches">
      {items.length === 0 ? (
        <p className="text-sm text-gray-500">Nothing yet. Your matches will show up here.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((m) => (
            <li key={m._id}>
              <button
                type="button"
                onClick={() => onSelect(m._id)}
                className={`w-full rounded-lg border px-3 py-2 text-left text-sm transition ${
                  activeId === m._id ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium text-gray-900">{m.title || 'Job description'}</span>
                  <span className="font-semibold text-indigo-600">{m.matchPercentage}%</span>
                </div>
                <div className="mt-0.5 text-xs text-gray-500">{new Date(m.createdAt).toLocaleDateString()}</div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}