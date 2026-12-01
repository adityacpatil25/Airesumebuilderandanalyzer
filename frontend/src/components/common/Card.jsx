export default function Card({ title, children, className = '' }) {
  return (
    <div className={`app-card rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100 ${className}`}>
      {title && <h3 className="mb-3 font-semibold text-gray-900">{title}</h3>}
      {children}
    </div>
  )
}