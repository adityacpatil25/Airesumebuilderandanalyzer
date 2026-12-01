import Input from '../common/Input'
import Button from '../common/Button'
import ItemCard from './ItemCard'
import { newEducation } from '../../utils/resumeHelpers'

export default function EducationForm({ value, onChange }) {
  const setItem = (i, patch) => onChange(value.map((it, idx) => (idx === i ? { ...it, ...patch } : it)))
  const remove = (i) => onChange(value.filter((_, idx) => idx !== i))

  return (
    <div className="space-y-4">
      {value.map((e, i) => (
        <ItemCard key={e.tempId} title={`Education ${i + 1}`} onRemove={() => remove(i)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Degree" value={e.degree || ''} onChange={(ev) => setItem(i, { degree: ev.target.value })} />
            <Input label="College / School" value={e.college || ''} onChange={(ev) => setItem(i, { college: ev.target.value })} />
            <Input label="CGPA / Percentage" placeholder="7.9/10" value={e.cgpa || ''} onChange={(ev) => setItem(i, { cgpa: ev.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Start year" value={e.startYear || ''} onChange={(ev) => setItem(i, { startYear: ev.target.value })} />
              <Input label="End year" value={e.endYear || ''} onChange={(ev) => setItem(i, { endYear: ev.target.value })} />
            </div>
          </div>
        </ItemCard>
      ))}

      <Button variant="secondary" onClick={() => onChange([...value, newEducation()])}>
        + Add education
      </Button>
    </div>
  )
}