import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Button from '../../components/common/Button'
import Alert from '../../components/common/Alert'
import Loader from '../../components/common/Loader'
import Card from '../../components/common/Card'
import ProgressBar from '../../components/interview/ProgressBar'
import QuestionCard from '../../components/interview/QuestionCard'
import EvaluationCard from '../../components/interview/EvaluationCard'
import { getInterview, submitAnswer } from '../../api/interview.api'
import { getErrorMessage } from '../../api/axios'
import usePageTitle from '../../hooks/usePageTitle'

const MAX_ANSWER = 3000

export default function InterviewRoom() {
  usePageTitle('Mock Interview')
  const { id } = useParams()
  const navigate = useNavigate()

  const [info, setInfo] = useState(null) // { role, totalQuestions }
  const [answered, setAnswered] = useState([])
  const [current, setCurrent] = useState(null)
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    getInterview(id)
      .then((res) => {
        const iv = res.data.interview
        if (iv.status === 'completed') {
          navigate(`/interview/${id}/result`, { replace: true })
          return
        }
        setInfo({ role: iv.role, totalQuestions: iv.totalQuestions })
        setAnswered(iv.answered)
        setCurrent(iv.currentQuestion)
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [id, navigate])

  // keep the newest question or feedback in view
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [answered.length, current?.number, done, submitting])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const text = answer.trim()
    if (!text) return setError('Write your answer first')

    setError('')
    setSubmitting(true)
    try {
      const res = await submitAnswer(id, text)
      const { evaluation, done: finished, nextQuestion } = res.data

      setAnswered((list) => [
        ...list,
        {
          number: current.number,
          type: current.type,
          isFollowUp: current.isFollowUp,
          question: current.text,
          answer: text,
          evaluation,
        },
      ])
      setAnswer('')

      if (finished) {
        setDone(true)
        setCurrent(null)
      } else {
        setCurrent(nextQuestion)
      }
    } catch (err) {
      setError(getErrorMessage(err)) // the answer stays in the box so you can retry
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <Loader text="Loading interview..." />
  if (!info) return <Alert type="error">{error || 'Interview not found'}</Alert>

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4">
        <div className="mb-2 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">{info.role} interview</h1>
          <Link to="/interview/new" className="text-sm text-gray-500 hover:underline">
            Leave (progress is saved)
          </Link>
        </div>
        <ProgressBar answered={answered.length} total={info.totalQuestions} done={done} />
      </div>

      {answered.length === 0 && !submitting && (
        <Alert type="info">
          Answer like in a real interview: 3 to 6 sentences with specific examples. For behavioral questions,
          use the STAR method. Press Ctrl+Enter to submit.
        </Alert>
      )}

      <div className="mt-4 space-y-4">
        {answered.map((t) => (
          <div key={t.number} className="space-y-3">
            <QuestionCard number={t.number} type={t.type} isFollowUp={t.isFollowUp} text={t.question} />
            <div className="ml-6 rounded-xl bg-indigo-50 p-4 text-sm text-gray-800">
              <span className="mb-1 block text-xs font-semibold uppercase text-indigo-600">Your answer</span>
              <p className="whitespace-pre-wrap">{t.answer}</p>
            </div>
            <EvaluationCard evaluation={t.evaluation} />
          </div>
        ))}

        {current && (
          <form onSubmit={handleSubmit} className="space-y-3">
            <QuestionCard
              number={current.number}
              type={current.type}
              isFollowUp={current.isFollowUp}
              text={current.text}
            />
            <textarea
              rows={7}
              value={answer}
              maxLength={MAX_ANSWER}
              disabled={submitting}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') handleSubmit(e)
              }}
              placeholder="Type your answer here..."
              aria-label="Your answer"
              className="w-full rounded-xl border border-gray-300 p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-50"
            />
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>
                {answer.length}/{MAX_ANSWER}
              </span>
            </div>
            <Alert type="error">{error}</Alert>
            <Button type="submit" loading={submitting}>
              Submit answer
            </Button>
          </form>
        )}

        {submitting && <Loader text="Evaluating your answer and preparing the next question..." />}

        {done && (
          <Card>
            <h3 className="font-semibold text-gray-900">🎉 Interview complete</h3>
            <p className="mt-1 text-sm text-gray-600">Your final report is ready to view.</p>
            <Button className="mt-4" onClick={() => navigate(`/interview/${id}/result`)}>
              View final report
            </Button>
          </Card>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  )
}