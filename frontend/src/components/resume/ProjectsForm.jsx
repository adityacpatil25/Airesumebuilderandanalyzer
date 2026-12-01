import Input from '../common/Input'
import Button from '../common/Button'
import ListField from '../common/ListField'
import ItemCard from './ItemCard'
import { newProject } from '../../utils/resumeHelpers'

export default function ProjectsForm({ value, onChange }) {
  const setItem = (i, patch) =>
    onChange(value.map((project, index) => (index === i ? { ...project, ...patch } : project)))
  const remove = (i) => onChange(value.filter((_, index) => index !== i))

  return (
    <div className="space-y-4">
      {value.map((project, i) => (
        <ItemCard key={project.tempId} title={`Project ${i + 1}`} onRemove={() => remove(i)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Project name"
              value={project.name || ''}
              onChange={(e) => setItem(i, { name: e.target.value })}
            />
            <Input
              label="GitHub URL"
              value={project.github || ''}
              onChange={(e) => setItem(i, { github: e.target.value })}
            />
            <Input
              label="Live demo URL"
              value={project.liveDemo || ''}
              onChange={(e) => setItem(i, { liveDemo: e.target.value })}
            />
          </div>
          <ListField
            className="mt-3"
            label="Description (one point per line)"
            value={project.description ? project.description.split('\n') : []}
            onChange={(lines) => setItem(i, { description: lines.join('\n') })}
          />
          <ListField
            className="mt-3"
            label="Technologies (comma separated)"
            separator="comma"
            value={project.technologies}
            onChange={(technologies) => setItem(i, { technologies })}
            placeholder="React, Node.js, MongoDB"
          />
        </ItemCard>
      ))}

      <Button variant="secondary" onClick={() => onChange([...value, newProject()])}>
        + Add project
      </Button>
    </div>
  )
}
