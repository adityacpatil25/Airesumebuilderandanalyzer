import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Alert from '../../components/common/Alert'
import Loader from '../../components/common/Loader'
import ReportView from '../../components/interview/ReportView'
import { getInterviewResult } from '../../api/interview.api'
import { getErrorMessage } from '../../api/axios'
import usePageTitle from '../../hooks/usePageTitle'

export default function InterviewResult() {
   usePageTitle('Mock Interview')
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getInterviewResult(id)
      .then((res) => setData(res.data))
      .catch((err) => {
        // not finished yet: go back to the interview
        if (err.response?.status === 400) navigate(`/interview/${id}`, { replace: true })
        else setError(getErrorMessage(err))
      })
  }, [id, navigate])

  if (error) return <Alert type="error">{error}</Alert>
  if (!data) return <Loader text="Preparing your report... this can take up to 20 seconds the first time." />

  return (
    <div className="mx-auto max-w-4xl">
      <ReportView role={data.role} report={data.report} turns={data.turns} />

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          to="/interview/new"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Practice again
        </Link>
        <Link
          to="/dashboard"
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  )
}