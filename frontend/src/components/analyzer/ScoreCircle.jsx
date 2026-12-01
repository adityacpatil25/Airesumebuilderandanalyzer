export default function ScoreCircle({ score = 0, size = 120, suffix = '', caption = 'out of 100' }) {
  const r = 52
  const circumference = 2 * Math.PI * r
  const color = score >= 75 ? '#6540d3' : score >= 50 ? '#8063dc' : '#4b3489'

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" width={size} height={size} className="-rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#e9e3f5" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - (circumference * score) / 100}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold" style={{ color }}>
          {score}
          {suffix}
        </span>
        <span className="text-xs text-gray-500">{caption}</span>
      </div>
    </div>
  )
}