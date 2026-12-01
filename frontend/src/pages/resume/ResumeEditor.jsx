import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Button from '../../components/common/Button'
import Alert from '../../components/common/Alert'
import Loader from '../../components/common/Loader'
import TemplatePicker from '../../components/resume/TemplatePicker'
import ResumePreview from '../../components/resume/ResumePreview'
import PersonalInfoForm from '../../components/resume/PersonalInfoForm'
import SummarySkillsForm from '../../components/resume/SummarySkillsForm'
import ExperienceForm from '../../components/resume/ExperienceForm'
import ProjectsForm from '../../components/resume/ProjectsForm'
import EducationForm from '../../components/resume/EducationForm'
import ExtrasForm from '../../components/resume/ExtrasForm'
import { getResume, updateResume, getResumePreview, downloadResumePdf } from '../../api/resume.api'
import { getErrorMessage, getBlobErrorMessage } from '../../api/axios'
import { withTempIds, cleanForSave } from '../../utils/resumeHelpers'
import usePageTitle from '../../hooks/usePageTitle'

const TABS = [
  { key: 'personal', label: 'Personal' },
  { key: 'summary', label: 'Summary & Skills' },
  { key: 'experience', label: 'Experience' },
  { key: 'projects', label: 'Projects' },
  { key: 'education', label: 'Education' },
  { key: 'extras', label: 'More' },
]

export default function ResumeEditor() {
   usePageTitle('Resume editor')
  const { id } = useParams()
  const navigate = useNavigate()

  const [resume, setResume] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('personal')
  const [html, setHtml] = useState('')
  const [fits, setFits] = useState(true)
  const [saveState, setSaveState] = useState('saved') // saved | saving | error
  const [downloading, setDownloading] = useState(false)

  const firstChange = useRef(true)
  const previewSeq = useRef(0)

  const refreshPreview = useCallback(async () => {
    const seq = ++previewSeq.current
    try {
      const res = await getResumePreview(id)
      if (seq === previewSeq.current) setHtml(res.data) // ignore outdated responses
    } catch {
      /* preview errors are not critical */
    }
  }, [id])

  // load the resume
  useEffect(() => {
    getResume(id)
      .then((res) => {
        setResume(withTempIds(res.data.resume))
        return refreshPreview()
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [id, refreshPreview])

  const saveNow = useCallback(async () => {
    if (!resume) return
    setSaveState('saving')
    try {
      await updateResume(id, cleanForSave(resume))
      setSaveState('saved')
      setError('')
      await refreshPreview()
    } catch (err) {
      setSaveState('error')
      setError(getErrorMessage(err))
    }
  }, [id, resume, refreshPreview])

  // auto-save 1 second after the last change
  useEffect(() => {
    if (!resume) return
    if (firstChange.current) {
      firstChange.current = false // the first value is just the loaded data
      return
    }
    setSaveState('saving')
    const timer = setTimeout(saveNow, 1000)
    return () => clearTimeout(timer)
  }, [resume, saveNow])

  const setField = (key, value) => setResume((r) => ({ ...r, [key]: value }))

  const handleBack = async () => {
    if (saveState !== 'saved') await saveNow()
    navigate('/resumes')
  }

  const handleDownload = async () => {
    setError('')
    setDownloading(true)
    try {
      if (saveState !== 'saved') await saveNow()
      const res = await downloadResumePdf(id)
      const url = URL.createObjectURL(res.data)
      const link = document.createElement('a')
      link.href = url
      link.download = `${(resume.personalInfo?.fullName || 'resume').trim().replace(/\s+/g, '_')}_Resume.pdf`
      link.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      setError(await getBlobErrorMessage(err))
    } finally {
      setDownloading(false)
    }
  }

  if (loading) return <Loader text="Loading resume..." />
  if (!resume) return <Alert type="error">{error || 'Resume not found'}</Alert>

  const saveLabel = { saved: 'All changes saved', saving: 'Saving...', error: 'Not saved' }[saveState]

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="secondary" onClick={handleBack}>
            ← Back
          </Button>
          <input
            value={resume.title || ''}
            onChange={(e) => setField('title', e.target.value)}
            aria-label="Resume title"
            className="rounded-lg border border-transparent px-2 py-1 text-lg font-semibold hover:border-gray-300 focus:border-gray-300 focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-sm ${saveState === 'error' ? 'text-red-600' : 'text-gray-500'}`}>{saveLabel}</span>
          <Button onClick={handleDownload} loading={downloading}>
            Download PDF
          </Button>
        </div>
      </div>

      <Alert type="error">{error}</Alert>
      <Alert type="error">
        {!fits ? 'This resume is too long for one page. Shorten the summary or remove some points.' : ''}
      </Alert>

      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        {/* left: editor */}
        <div className="space-y-4">
          <TemplatePicker value={resume.templateId} onChange={(v) => setField('templateId', v)} />

          <div className="flex flex-wrap gap-1 border-b">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium ${
                  tab === t.key
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
                        {tab === 'personal' && (
              <PersonalInfoForm
                value={resume.personalInfo}
                onChange={(v) => setField('personalInfo', v)}
                showPhoto={resume.templateId === 4}
                resumeId={id}
                onPhotoChange={(url) =>
                  setResume((r) => ({ ...r, personalInfo: { ...r.personalInfo, photoUrl: url } }))
                }
              />
            )}
            {tab === 'summary' && (
              <SummarySkillsForm
                summary={resume.summary}
                skills={resume.skills}
                onSummary={(v) => setField('summary', v)}
                onSkills={(v) => setField('skills', v)}
              />
            )}
            {tab === 'experience' && (
              <ExperienceForm value={resume.experience} onChange={(v) => setField('experience', v)} />
            )}
            {tab === 'projects' && (
              <ProjectsForm value={resume.projects} onChange={(v) => setField('projects', v)} />
            )}
            {tab === 'education' && (
              <EducationForm value={resume.education} onChange={(v) => setField('education', v)} />
            )}
            {tab === 'extras' && <ExtrasForm resume={resume} onChange={setField} />}
          </div>
        </div>

        {/* right: live preview */}
        <div className="lg:sticky lg:top-4 lg:self-start">
          <ResumePreview html={html} onFitChange={setFits} />
        </div>
      </div>
    </div>
  )
}