import { typeLabel } from '../../utils/constants'

export default function QuestionCard({ number, type, isFollowUp, text }) {
  return (
    <div className="rounded-xl bg-indigo-600 p-4 text-white">
      <div className="mb-2 flex items-center gap-2 text-xs">
        <span className="rounded-full bg-white/20 px-2 py-0.5">Question {number}</span>
        <span className="rounded-full bg-white/20 px-2 py-0.5">{isFollowUp ? 'Follow-up' : typeLabel(type)}</span>
      </div>
      <p className="text-base leading-relaxed">{text}</p>
    </div>
  )
}