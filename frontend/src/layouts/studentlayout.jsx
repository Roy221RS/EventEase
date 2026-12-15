import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  CalendarDays,
  ClipboardList,
  MessageSquare,
  LogOut,
  GraduationCap,
  Bell,
  UserRound,
  Sparkles,
  Menu,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { clearAuth, getStoredUser } from '../utils/auth.js'

const navigation = [
  { name: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
  { name: 'Browse Events', path: '/student/events', icon: CalendarDays },
  { name: 'My Registrations', path: '/student/registrations', icon: ClipboardList },
  { name: 'Feedback', path: '/student/feedback', icon: MessageSquare },
]

function StudentLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const user = getStoredUser()

  const currentPage =
    navigation.find((item) => item.path === location.pathname)?.name || 'Dashboard'

  const handleLogout = () => {
    clearAuth()
    window.location.href = '/login'
  }

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-800">

      {/* Mobile Overlay */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200/80 bg-white px-6 py-7 transition-transform duration-300 lg:translate-x-0 ${
        menuOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>

        <div className="mb-12 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-violet-600 p-2.5 text-white shadow-lg shadow-violet-200">
              <GraduationCap size={25} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">EventEase</h1>
              <p className="text-xs font-medium text-slate-400">CAMPUS EVENTS</p>
            </div>
          </div>

          <button onClick={() => setMenuOpen(false)} className="text-slate-400 lg:hidden">
            <X size={21} />
          </button>
        </div>

        <div className="mb-4 px-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Workspace
          </p>
        </div>

        <nav className="flex-1 space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center gap-3.5 rounded-xl px-4 py-3.5 text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-violet-50 text-violet-700 shadow-sm'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon size={19} className={isActive ? 'text-violet-600' : 'text-slate-400 group-hover:text-slate-700'} />
                    {item.name}
                    {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-600" />}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        <div className="mb-5 rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-4">
          <div className="mb-2 flex items-center gap-2 text-violet-700">
            <Sparkles size={17} />
            <span className="text-xs font-bold">Stay involved</span>
          </div>
          <p className="text-xs leading-relaxed text-slate-500">
            Discover campus events, connect with people and make every experience count.
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-slate-500 transition hover:bg-red-50 hover:text-red-600"
        >
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <div className="min-h-screen lg:ml-72">

        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur-xl sm:px-8 lg:px-10">

          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(true)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-xs font-medium text-slate-400">Student Portal</p>
              <h2 className="text-base font-bold text-slate-900 sm:text-lg">{currentPage}</h2>
            </div>
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            <button className="relative rounded-xl p-2.5 text-slate-400 transition hover:bg-violet-50 hover:text-violet-600">
              <Bell size={20} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-violet-600" />
            </button>

            <div className="h-8 w-px bg-slate-200" />

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 text-violet-700">
                <UserRound size={20} />
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-bold text-slate-800">{user?.full_name || 'Student'}</p>
                <p className="text-xs text-slate-400">{user?.department || 'Campus Member'}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-[1600px] p-5 sm:p-8 lg:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default StudentLayout