import ListField from '../common/ListField'

export default function ExtrasForm({ resume, onChange }) {
  return (
    <div className="space-y-4">
      <ListField
        label="Certifications (one per line)"
        value={resume.certifications}
        onChange={(v) => onChange('certifications', v)}
        placeholder="Generative AI Mastermind Program — Outskill (2025)"
      />
      <ListField
        label="Achievements (one per line)"
        value={resume.achievements}
        onChange={(v) => onChange('achievements', v)}
        placeholder="Global rank 10,378 in TCS CodeVita Season 13"
      />
      <ListField
        label="Languages (comma separated)"
        separator="comma"
        value={resume.languages}
        onChange={(v) => onChange('languages', v)}
        placeholder="Marathi, Hindi, English"
      />
      <ListField
        label="Interests (comma separated)"
        separator="comma"
        value={resume.interests}
        onChange={(v) => onChange('interests', v)}
      />
    </div>
  )
}