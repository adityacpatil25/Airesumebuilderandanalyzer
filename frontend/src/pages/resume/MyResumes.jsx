import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../../components/common/Button'
import Alert from '../../components/common/Alert'
import ResumeCard from '../../components/resume/ResumeCard'
import useAuth from '../../hooks/useAuth'
import { getResumes, createResume, deleteResume } from '../../api/resume.api'
import { getErrorMessage } from '../../api/axios'
import EmptyState from '../../components/common/EmptyState'
import CardSkeleton from '../../components/common/CardSkeleton'
import usePageTitle from '../../hooks/usePageTitle'

export default function MyResumes() {
  usePageTitle('My Resumes')
  const { user } = useAuth()
  const navigate = useNavigate()
  const [resumes, setResumes] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getResumes()
      .then((res) => setResumes(res.data.resumes))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  const handleCreate = async () => {
    setCreating(true)
    setError('')
    try {
      const res = await createResume({
        title: 'Untitled Resume',
        templateId: 1,
        personalInfo: { fullName: user?.name || '', email: user?.email || '' },
      })
      navigate(`/resumes/${res.data.resume._id}/edit`)
    } catch (err) {
      setError(getErrorMessage(err))
      setCreating(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resume? This cannot be undone.')) return
    try {
      await deleteResume(id)
      setResumes((list) => list.filter((r) => r._id !== id))
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">My Resumes</h1>
        <Button onClick={handleCreate} loading={creating}>
          + New resume
        </Button>
      </div>

      <div className="mt-4">
        <Alert type="error">{error}</Alert>
      </div>
      {loading ? (
        <div className="mt-6">
          <CardSkeleton />
        </div>
      ) : resumes.length === 0 ? (
        <EmptyState
          icon="📄"
          title="No resumes yet"
          text="Create your first one-page resume and pick a template."
          action={
            <Button onClick={handleCreate} loading={creating}>
              + New resume
            </Button>
          }
        />
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {resumes.map((resume) => (
            <ResumeCard key={resume._id} resume={resume} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  )
}