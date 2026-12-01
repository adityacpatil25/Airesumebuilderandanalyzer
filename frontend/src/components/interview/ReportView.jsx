import Card from '../common/Card'
import ScoreBar from '../common/ScoreBar'
import ScoreCircle from '../analyzer/ScoreCircle'
import { typeLabel } from '../../utils/constants'

export default function ReportView({ role, report = {}, turns = [] }) {
  const {
    overallScore = 0,
    technicalKnowledge = 0,
    communication = 0,
    answerRelevance = 0,
    strengths = [],
    improvements = [],
    summary,
  } = report

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center gap-5">
          <ScoreCircle score={overallScore} suffix="%" caption="practice score" />
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Interview Report</h2>
            <p className="text-sm text-gray-600">Role: {role}</p>
            {summary && <p className="mt-2 max-w-xl text-sm text-gray-700">{summary}</p>}
          </div>
        </div>
        <p className="mt-4 text-xs text-gray-500">
          These are AI estimates based on your written answers, meant for practice. They do not predict real
          interview results.
        </p>
      </Card>

      <Card title="Score breakdown">
        <div className="grid gap-4 sm:grid-cols-3">
          <ScoreBar label="Technical knowledge" value={technicalKnowledge} />
          <ScoreBar label="Communication" value={communication} />
          <ScoreBar label="Answer relevance" value={answerRelevance} />
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title="✅ Strengths">
          {strengths.length ? (
            <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
              {strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500">No strengths listed.</p>
          )}
        </Card>
        <Card title="⚠️ Improve">
          {improvements.length ? (
            <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
              {improvements.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500">Nothing to improve.</p>
          )}
        </Card>
      </div>

      <Card title="Tip for behavioral questions">
        <p className="text-sm text-gray-700">
          Structure your answer with <b>STAR</b>: <b>S</b>ituation (the context), <b>T</b>ask (your goal),{' '}
          <b>A</b>ction (what you did) and <b>R</b>esult (what happened).
        </p>
      </Card>

      <Card title="Question by question">
        <div className="space-y-2">
          {turns.map((t, i) => (
            <details key={i} className="rounded-lg border border-gray-200 p-3">
              <summary className="cursor-pointer text-sm font-medium text-gray-800">
                Q{i + 1} · {t.isFollowUp ? 'Follow-up' : typeLabel(t.type)} ·{' '}
                <span className="text-indigo-600">{t.evaluation?.score ?? '-'}/10</span>
              </summary>
              <div className="mt-3 space-y-2 text-sm">
                <p className="text-gray-900">
                  <b>Question: </b>
                  {t.question}
                </p>
                <p className="rounded-lg bg-gray-50 p-2 text-gray-700">
                  <b>Your answer: </b>
                  {t.answer}
                </p>
                {t.evaluation?.feedback && <p className="text-gray-700">{t.evaluation.feedback}</p>}
                {t.evaluation?.tip && (
                  <p className="text-gray-600">
                    <span className="font-medium text-indigo-700">Tip: </span>
                    {t.evaluation.tip}
                  </p>
                )}
              </div>
            </details>
          ))}
        </div>
      </Card>
    </div>
  )
}