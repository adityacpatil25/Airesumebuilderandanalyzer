import { useEffect, useRef, useState } from 'react'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Alert from '../../components/common/Alert'
import Loader from '../../components/common/Loader'
import usePageTitle from '../../hooks/usePageTitle'
import { getAdminStats, getUsers, deleteUserById } from '../../api/admin.api'
import { getErrorMessage } from '../../api/axios'

const STAT_LABELS = [
  ['users', 'Users'],
  ['newUsers', 'New (7 days)'],
  ['resumes', 'Resumes'],
  ['analyses', 'Analyses'],
  ['jobMatches', 'Job matches'],
  ['interviews', 'Interviews'],
  ['completedInterviews', 'Completed interviews'],
]

export default function AdminDashboard() {
  usePageTitle('Admin')

  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [page, setPage] = useState(1)
  const [input, setInput] = useState('')
  const [query, setQuery] = useState('')
  const [reload, setReload] = useState(0)
  const [loadedRequest, setLoadedRequest] = useState(null)
  const [error, setError] = useState('')
  const latestRequest = useRef(0)
  const requestKey = `${page}:${query}:${reload}`
  const loading = loadedRequest !== requestKey

  useEffect(() => {
    getAdminStats()
      .then((res) => setStats(res.data.stats))
      .catch((err) => setError(getErrorMessage(err)))
  }, [reload])

  useEffect(() => {
    const requestId = ++latestRequest.current
    getUsers({ page, search: query })
      .then((res) => {
        if (requestId !== latestRequest.current) return
        setUsers(res.data.users)
        setTotal(res.data.total)
        setPages(res.data.pages)
      })
      .catch((err) => {
        if (requestId === latestRequest.current) setError(getErrorMessage(err))
      })
      .finally(() => {
        if (requestId === latestRequest.current) setLoadedRequest(requestKey)
      })
  }, [page, query, reload, requestKey])

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(1)
    setQuery(input.trim())
  }

  const handleDelete = async (u) => {
    if (!window.confirm(`Delete ${u.email} and ALL their resumes, analyses and interviews? This cannot be undone.`)) {
      return
    }
    setError('')
    try {
      await deleteUserById(u._id)
      setReload((n) => n + 1)
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Admin</h1>
      <p className="mt-1 text-sm text-gray-600">Usage overview and user management. Resume content is not shown here.</p>

      <div className="mt-4">
        <Alert type="error">{error}</Alert>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {STAT_LABELS.map(([key, label]) => (
          <Card key={key}>
            <div className="text-2xl font-bold text-indigo-600">{stats ? stats[key] : '–'}</div>
            <div className="text-xs text-gray-500">{label}</div>
          </Card>
        ))}
      </div>

      <Card title={`Users (${total})`} className="mt-6">
        <form onSubmit={handleSearch} className="mb-4 flex gap-2">
          <Input
            aria-label="Search users"
            placeholder="Search by name or email"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1"
          />
          <Button type="submit">Search</Button>
        </form>

        {loading ? (
          <Loader />
        ) : users.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">No users found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b text-xs uppercase text-gray-500">
                <tr>
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Email</th>
                  <th className="py-2 pr-3">Verified</th>
                  <th className="py-2 pr-3">Role</th>
                  <th className="py-2 pr-3">Joined</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-b last:border-0">
                    <td className="py-2 pr-3 font-medium text-gray-900">{u.name}</td>
                    <td className="py-2 pr-3 text-gray-700">{u.email}</td>
                    <td className="py-2 pr-3">{u.isEmailVerified ? '✅' : '—'}</td>
                    <td className="py-2 pr-3">{u.role}</td>
                    <td className="py-2 pr-3 text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="py-2 text-right">
                      {u.role !== 'admin' && (
                        <button
                          type="button"
                          onClick={() => handleDelete(u)}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between">
          <Button variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            ← Previous
          </Button>
          <span className="text-sm text-gray-500">
            Page {page} of {pages}
          </span>
          <Button variant="secondary" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>
            Next →
          </Button>
        </div>
      </Card>
    </div>
  )
}