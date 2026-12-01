import Input from '../common/Input'
import Button from '../common/Button'
import ListField from '../common/ListField'
import ItemCard from './ItemCard'
import { newExperience } from '../../utils/resumeHelpers'

export default function ExperienceForm({ value, onChange }) {
  const setItem = (i, patch) => onChange(value.map((it, idx) => (idx === i ? { ...it, ...patch } : it)))
  const remove = (i) => onChange(value.filter((_, idx) => idx !== i))

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">Add jobs and internships here.</p>

      {value.map((exp, i) => (
        <ItemCard key={exp.tempId} title={`Experience ${i + 1}`} onRemove={() => remove(i)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Role" value={exp.role || ''} onChange={(e) => setItem(i, { role: e.target.value })} />
            <Input label="Company" value={exp.company || ''} onChange={(e) => setItem(i, { company: e.target.value })} />
            <Input
              label="Duration"
              className="sm:col-span-2"
              placeholder="May 2025 – Jun 2025"
              value={exp.duration || ''}
              onChange={(e) => setItem(i, { duration: e.target.value })}
            />
          </div>
          <ListField
            label="What you did (one point per line)"
            className="mt-3"
            value={exp.responsibilities}
            onChange={(v) => setItem(i, { responsibilities: v })}
          />
        </ItemCard>
      ))}

      <Button variant="secondary" onClick={() => onChange([...value, newExperience()])}>
        + Add experience
      </Button>
    </div>
  )
}