import Input from '../common/Input'
import PhotoUploader from './PhotoUploader'

export default function PersonalInfoForm({ value, onChange, showPhoto, resumeId, onPhotoChange }) {
  const set = (key) => (e) => onChange({ ...value, [key]: e.target.value })

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {showPhoto && (
        <div className="sm:col-span-2">
          <PhotoUploader resumeId={resumeId} photoUrl={value.photoUrl || ''} onChange={onPhotoChange} />
        </div>
      )}

      <Input label="Full name" value={value.fullName || ''} onChange={set('fullName')} />
      <Input label="Job title" placeholder="MERN Stack Developer" value={value.jobTitle || ''} onChange={set('jobTitle')} />
      <Input label="Email" type="email" value={value.email || ''} onChange={set('email')} />
      <Input label="Phone" value={value.phone || ''} onChange={set('phone')} />
      <Input label="Location" className="sm:col-span-2" placeholder="Kolhapur, Maharashtra" value={value.location || ''} onChange={set('location')} />
      <Input label="LinkedIn" placeholder="linkedin.com/in/yourname" value={value.linkedin || ''} onChange={set('linkedin')} />
      <Input label="GitHub" placeholder="github.com/yourname" value={value.github || ''} onChange={set('github')} />
      <Input label="Portfolio" className="sm:col-span-2" placeholder="yourname.vercel.app" value={value.portfolio || ''} onChange={set('portfolio')} />
    </div>
  )
}