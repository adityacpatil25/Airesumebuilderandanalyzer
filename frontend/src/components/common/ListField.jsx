import { useId, useState } from 'react'

// Shows an array as text. "newline" = one item per line, "comma" = comma-separated.
export default function ListField({
  label,
  value = [],
  onChange,
  separator = 'newline',
  rows = 4,
  placeholder = '',
  hint = '',
  className = '',
}) {
  const id = useId()
  const isComma = separator === 'comma'
  const [text, setText] = useState((value || []).join(isComma ? ', ' : '\n'))

  const handleChange = (e) => {
    const t = e.target.value
    setText(t)
    onChange(
      t
        .split(isComma ? ',' : '\n')
        .map((s) => s.trim())
        .filter(Boolean)
    )
  }

  const base =
    'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500'

  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1 block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      {isComma ? (
        <input id={id} className={base} value={text} onChange={handleChange} placeholder={placeholder} />
      ) : (
        <textarea id={id} rows={rows} className={base} value={text} onChange={handleChange} placeholder={placeholder} />
      )}
      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </div>
  )
}