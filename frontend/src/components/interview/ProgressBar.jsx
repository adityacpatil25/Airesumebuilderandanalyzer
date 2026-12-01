export default function ProgressBar({ answered, total, done }) {
  const pct = done ? 100 : Math.round((answered / total) * 100)

  return (
    <div>
      <div className="mb-1 flex justify-between text-xs text-gray-500">
        <span>{done ? 'Completed' : `Question ${Math.min(answered + 1, total)} of ${total}`}</span>
        <span>{pct}%</span>
      </div>
      <div className="h-2 rounded-full bg-gray-100">
        <div className="h-2 rounded-full bg-indigo-600 transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}