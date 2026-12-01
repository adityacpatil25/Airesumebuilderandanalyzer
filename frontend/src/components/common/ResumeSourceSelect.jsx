export default function ResumeSourceSelect({ resumes, uploaded, value, onChange }) {
  return (
    <div>
      <label htmlFor="resumeSource" className="mb-1 block text-sm font-medium text-gray-700">
        Resume
      </label>
      <select
        id="resumeSource"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
      >
        {resumes.length > 0 && (
          <optgroup label="Built in the app">
            {resumes.map((r) => (
              <option key={r._id} value={`resume:${r._id}`}>
                {r.title || 'Untitled Resume'}
              </option>
            ))}
          </optgroup>
        )}
        {uploaded.length > 0 && (
          <optgroup label="Uploaded files">
            {uploaded.map((a) => (
              <option key={a._id} value={`analysis:${a._id}`}>
                {a.fileName || 'Uploaded file'} · {new Date(a.createdAt).toLocaleDateString()}
              </option>
            ))}
          </optgroup>
        )}
      </select>
    </div>
  )
}