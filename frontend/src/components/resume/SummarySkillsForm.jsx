import TextArea from '../common/TextArea'
import ListField from '../common/ListField'

export default function SummarySkillsForm({ summary, skills, onSummary, onSkills }) {
  return (
    <div className="space-y-4">
      <TextArea
        label="Professional summary"
        rows={5}
        maxLength={600}
        value={summary || ''}
        onChange={(e) => onSummary(e.target.value)}
        hint={`${(summary || '').length}/600 characters. Keep it to 2-3 lines so the resume stays on one page.`}
      />
      <ListField
        label="Skills (one line each)"
        rows={6}
        value={skills}
        onChange={onSkills}
        placeholder={'Languages: JavaScript, SQL, HTML5\nFrameworks: React.js, Node.js, Express.js\nDatabases: MongoDB, MySQL'}
        hint='Write "Category: item, item" to get a bold label, or just list skills without a category.'
      />
    </div>
  )
}