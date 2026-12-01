import { useEffect, useState } from 'react'
import Card from '../common/Card'
import { getTemplates } from '../../api/resume.api'

export default function TemplatePicker({ value, onChange }) {
  const [templates, setTemplates] = useState([])

  useEffect(() => {
    getTemplates()
      .then((res) => setTemplates(res.data.templates))
      .catch(() => {})
  }, [])

  return (
    <Card title="Template">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {templates.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onChange(t.id)}
            className={`rounded-lg border px-2 py-2 text-left text-sm transition ${
              value === t.id
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="font-medium">
              {t.id}. {t.name}
            </div>
            {t.hasPhoto && <div className="text-xs text-gray-500">with photo</div>}
          </button>
        ))}
      </div>
    </Card>
  )
}