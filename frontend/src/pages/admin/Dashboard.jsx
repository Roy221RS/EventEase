import { useNavigate } from 'react-router-dom'
import {
  CalendarDays,
  Users,
  ClipboardList,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  MapPin,
  Plus,
  Download,
  Sparkles,
  CalendarCheck,
  ArrowRight,
} from 'lucide-react'

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'

const stats = [
  {
    title: 'Total Events',
    value: '24',
    change: '+12.5%',
    positive: true,
    icon: CalendarDays,
    color: 'bg-violet-50 text-violet-600',
  },
  {
    title: 'Registered Students',
    value: '1,284',
    change: '+8.2%',
    positive: true,
    icon: Users,
    color: 'bg-blue-50 text-blue-600',
  },
  {
    title: 'Total Registrations',
    value: '3,642',
    change: '+18.4%',
    positive: true,
    icon: ClipboardList,
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    title: 'Upcoming Events',
    value: '08',
    change: '-2.4%',
    positive: false,
    icon: TrendingUp,
    color: 'bg-orange-50 text-orange-600',
  },
]

const chartData = [
  { month: 'Jul', registrations: 240 },
  { month: 'Aug', registrations: 380 },
  { month: 'Sep', registrations: 310 },
  { month: 'Oct', registrations: 520 },
  { month: 'Nov', registrations: 450 },
  { month: 'Dec', registrations: 680 },
]

const events = [
  {
    name: 'Tech Innovators Summit',
    category: 'Technology',
    date: '18 Dec 2026',
    venue: 'Main Auditorium',
    registrations: 245,
    status: 'Upcoming',
  },
  {
    name: 'Cultural Fest 2026',
    category: 'Cultural',
    date: '22 Dec 2026',
    venue: 'College Ground',
    registrations: 380,
    status: 'Upcoming',
  },
  {
    name: 'AI & ML Workshop',
    category: 'Workshop',
    date: '26 Dec 2026',
    venue: 'Seminar Hall',
    registrations: 96,
    status: 'Open',
  },
]

const recentRegistrations = [
  { name: 'Aarav Sharma', event: 'Tech Innovators Summit', time: '10 min ago' },
  { name: 'Priya Nair', event: 'Cultural Fest 2026', time: '25 min ago' },
  { name: 'Rahul Verma', event: 'AI & ML Workshop', time: '1 hour ago' },
  { name: 'Ananya Rao', event: 'Tech Innovators Summit', time: '2 hours ago' },
]

const eventSummary = [
  { label: 'Published Events', value: 16, color: 'bg-violet-500' },
  { label: 'Draft Events', value: 5, color: 'bg-orange-400' },
  { label: 'Completed Events', value: 3, color: 'bg-emerald-500' },
]

function AdminDashboard() {
  const navigate = useNavigate()

  const exportCSV = () => {
    const headers = ['Event', 'Category', 'Date', 'Venue', 'Registrations', 'Status']

    const rows = events.map((event) => [
      event.name,
      event.category,
      event.date,
      event.venue,
      event.registrations,
      event.status,
    ])

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((value) => `"${value}"`).join(',')),
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'eventease-events.csv'
    link.click()

    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-8">

      {/* Header */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700">
            <Sparkles size={14} />
            ADMIN OVERVIEW
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            Here's what's happening across your campus events.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={exportCSV}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
          >
            <Download size={17} />
            Export
          </button>

          <button
            onClick={() => navigate('/admin/events')}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-700"
          >
            <Plus size={18} />
            Create Event
          </button>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.title}
              className="group rounded-2xl border border-slate-200/80 bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/50"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-2xl p-3.5 ${stat.color}`}>
                  <Icon size={22} />
                </div>

                <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                  stat.positive
                    ? 'bg-emerald-50 text-emerald-600'
                    : 'bg-red-50 text-red-500'
                }`}>
                  {stat.positive
                    ? <ArrowUpRight size={14} />
                    : <ArrowDownRight size={14} />
                  }
                  {stat.change}
                </span>
              </div>

              <p className="mt-5 text-sm font-semibold text-slate-500">
                {stat.title}
              </p>

              <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
                {stat.value}
              </h2>

              <p className="mt-2 text-xs text-slate-400">
                Compared to previous period
              </p>
            </div>
          )
        })}
      </section>

      {/* Analytics and Summary */}
      <section className="grid gap-6 xl:grid-cols-3">

        {/* Registration Chart */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 xl:col-span-2">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Registration Analytics
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Monthly registration overview
              </p>
            </div>

            <span className="rounded-lg bg-violet-50 px-3 py-2 text-xs font-bold text-violet-700">
              Last 6 months
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="registrationColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7c3aed" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e2e8f0"
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  dy={10}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                />

                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 8px 24px rgba(15,23,42,0.08)',
                    fontSize: '13px',
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="registrations"
                  stroke="#7c3aed"
                  strokeWidth={3}
                  fill="url(#registrationColor)"
                  activeDot={{ r: 6, fill: '#7c3aed' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Event Summary */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Event Summary
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Current event status
              </p>
            </div>

            <div className="rounded-xl bg-violet-50 p-2.5 text-violet-600">
              <CalendarCheck size={20} />
            </div>
          </div>

          <div className="mt-8 space-y-7">
            {eventSummary.map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-medium text-slate-600">
                    {item.label}
                  </span>
                  <span className="font-bold text-slate-900">
                    {item.value}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${(item.value / 24) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-9 rounded-xl border border-violet-100 bg-violet-50/70 p-4">
            <div className="flex items-center gap-2 text-violet-800">
              <Sparkles size={16} />
              <p className="text-sm font-bold">
                Keep your campus engaged!
              </p>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-violet-600">
              Create exciting events and give students more opportunities to participate.
            </p>
          </div>
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-6">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Upcoming Events
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage your latest campus events
            </p>
          </div>

          <button
            onClick={() => navigate('/admin/events')}
            className="flex items-center gap-2 text-sm font-bold text-violet-600 transition hover:text-violet-800"
          >
            View all <ArrowRight size={16} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="px-6 py-4 font-bold">Event</th>
                <th className="px-6 py-4 font-bold">Date</th>
                <th className="px-6 py-4 font-bold">Venue</th>
                <th className="px-6 py-4 font-bold">Registrations</th>
                <th className="px-6 py-4 font-bold">Status</th>
              </tr>
            </thead>

            <tbody>
              {events.map((event) => (
                <tr
                  key={event.name}
                  className="border-b border-slate-50 transition last:border-0 hover:bg-slate-50/70"
                >
                  <td className="px-6 py-5">
                    <p className="font-bold text-slate-800">
                      {event.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {event.category}
                    </p>
                  </td>

                  <td className="px-6 py-5 text-sm text-slate-600">
                    {event.date}
                  </td>

                  <td className="px-6 py-5 text-sm text-slate-600">
                    <span className="flex items-center gap-2">
                      <MapPin size={14} className="text-violet-500" />
                      {event.venue}
                    </span>
                  </td>

                  <td className="px-6 py-5 text-sm font-bold text-slate-700">
                    {event.registrations}
                  </td>

                  <td className="px-6 py-5">
                    <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                      {event.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Registrations */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6">
        <div className="mb-6">
          <h2 className="text-lg font-extrabold text-slate-900">
            Recent Registrations
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Latest student activity
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {recentRegistrations.map((registration) => (
            <div
              key={`${registration.name}-${registration.event}`}
              className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-50 text-sm font-extrabold text-violet-700">
                  {registration.name.charAt(0)}
                </div>

                <div>
                  <p className="text-sm font-bold text-slate-800">
                    {registration.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {registration.event}
                  </p>
                </div>
              </div>

              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                <Clock size={14} />
                {registration.time}
              </span>
            </div>
          ))}
        </div>
      </section>

    </div>
  )
}

export default AdminDashboard