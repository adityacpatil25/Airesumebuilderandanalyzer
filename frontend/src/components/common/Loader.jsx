export default function Loader({ fullScreen = false, text = '' }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 ${
        fullScreen ? 'min-h-screen' : 'py-10'
      }`}
    >
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      {text && <p className="text-sm text-gray-500">{text}</p>}
    </div>
  )
}