import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'

export default function AppLayout() {
  return (
    <div className="app-shell min-h-screen bg-gray-50">
      <Navbar />
      <main className="app-main mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}