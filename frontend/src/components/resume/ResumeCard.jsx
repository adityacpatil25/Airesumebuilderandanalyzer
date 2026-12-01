import { Link } from 'react-router-dom'
import Card from '../common/Card'
import Button from '../common/Button'

export default function ResumeCard({ resume, onDelete }) {
  const name = resume.personalInfo?.fullName
  const role = resume.personalInfo?.jobTitle

  return (
    <Card>
      <h3 className="truncate font-semibold text-gray-900">{resume.title || 'Untitled Resume'}</h3>
      <p className="mt-1 truncate text-sm text-gray-600">{[name, role].filter(Boolean).join(' · ') || 'No details yet'}</p>
      <p className="mt-2 text-xs text-gray-400">
        Template {resume.templateId} · Updated {new Date(resume.updatedAt).toLocaleDateString()}
      </p>
      <div className="mt-4 flex gap-2">
        <Link to={`/resumes/${resume._id}/edit`}>
          <Button>Edit</Button>
        </Link>
        <Button variant="secondary" onClick={() => onDelete(resume._id)}>
          Delete
        </Button>
      </div>
    </Card>
  )
}