import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CalendarDays,
  Users,
  ClipboardList,
  TrendingUp,
  Clock,
  MapPin,
  Sparkles,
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
import Card from '../../components/common/card.jsx'
import Badge from '../../components/common/Badge.jsx'
import Button from '../../components/common/button.jsx'
import api from '../../api/client.js'
import { formatDateTime, getMessage } from '../../utils/formatters.js'

function AdminDashboard() {
  const navigate = useNavigate()
  const [dashboard, setDashboard] = useState(null)
  const [reports, setReports] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        setLoading(true)
        const [dashRes, reportRes] = await Promise.all([
          api.get('/admin/dashboard'),
          api.get('/admin/reports'),
        ])
        if (mounted) {
          setDashboard(dashRes.data?.data || null)
          setReports(reportRes.data?.data || null)
        }
      } catch (err) {
        if (mounted) setError(getMessage(err, 'Unable to load dashboard.'))
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [])

  if (loading) return <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">Loading dashboard...</div>
  if (error) return <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">{error}</div>

  const totals = dashboard?.totals || {}
  const upcoming = dashboard?.upcoming_events || []
  const popular = reports?.popular_events || []
  const chartData = popular.slice(0, 6).map((item) => ({
    name: item.title.length > 14 ? `${item.title.slice(0, 14)}…` : item.title,
    registrations: Number(item.confirmed_registrations || 0),
  }))
  const stats = [
    { title: 'Total Students', value: totals.total_students ?? 0, icon: Users, color: 'bg-violet-50 text-violet-600' },
    { title: 'Total Events', value: totals.total_events ?? 0, icon: CalendarDays, color: 'bg-blue-50 text-blue-600' },
    { title: 'Confirmed Registrations', value: totals.confirmed_registrations ?? 0, icon: ClipboardList, color: 'bg-emerald-50 text-emerald-600' },
    { title: 'Published Events', value: totals.published_events ?? 0, icon: TrendingUp, color: 'bg-orange-50 text-orange-600' },
  ]

  const exportCSV = () => {
    const rows = [
      ['Event', 'Registrations', 'Status'],
      ...popular.map((event) => [event.title, event.confirmed_registrations, event.status]),
    ]
    const content = rows.map((row) => row.join(',')).join('\n')
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'eventease-popular-events.csv'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-9">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
            <Sparkles size={14} /> Admin overview
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Dashboard</h1>
          <p className="mt-2 text-sm text-slate-500">Live totals from the EventEase database.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={exportCSV}>Export CSV</Button>
          <Button onClick={() => navigate('/admin/events')}>Manage Events</Button>
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className="border border-slate-200/80 bg-white p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500">{stat.title}</p>
                  <h2 className="mt-3 text-4xl font-extrabold text-slate-900">{stat.value}</h2>
                </div>
                <div className={`rounded-2xl p-3.5 ${stat.color}`}><Icon size={23} /></div>
              </div>
            </Card>
          )
        })}
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="border border-slate-200/80 bg-white p-6 xl:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">Most Popular Events</h2>
          <p className="mt-1 text-sm text-slate-500">Confirmed registrations per event</p>
          <div className="mt-5 h-72">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <defs>
                    <linearGradient id="colorReg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="registrations" stroke="#7c3aed" fill="url(#colorReg)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">No registration data yet.</div>
            )}
          </div>
        </Card>

        <Card className="border border-slate-200/80 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">Upcoming Events</h2>
          <p className="mt-1 text-sm text-slate-500">Next scheduled events</p>
          <div className="mt-5 space-y-4">
            {upcoming.length === 0 ? <p className="text-sm text-slate-400">No upcoming published events.</p> : upcoming.map((event) => (
              <div key={event.event_id} className="rounded-xl border border-slate-100 p-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold text-slate-800">{event.title}</h3>
                  <Badge variant="success">{event.available_seats} seats</Badge>
                </div>
                <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><Clock size={13} /> {formatDateTime(event.starts_at)}</span>
                  <span className="flex items-center gap-1"><MapPin size={13} /> {event.venue_name || 'Venue'}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Quick Snapshot</h2>
          <Button variant="outline" size="sm" onClick={() => navigate('/admin/reports')}>View Reports</Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="border border-slate-200/80 bg-white p-5"><p className="text-sm text-slate-500">Present Attendance</p><h3 className="mt-2 text-3xl font-bold text-emerald-600">{totals.present_count ?? 0}</h3></Card>
          <Card className="border border-slate-200/80 bg-white p-5"><p className="text-sm text-slate-500">Feedback Submitted</p><h3 className="mt-2 text-3xl font-bold text-violet-600">{totals.feedback_count ?? 0}</h3></Card>
          <Card className="border border-slate-200/80 bg-white p-5"><p className="text-sm text-slate-500">Cancelled Registrations</p><h3 className="mt-2 text-3xl font-bold text-red-500">{totals.cancelled_registrations ?? 0}</h3></Card>
        </div>
      </section>
    </div>
  )
}

export default AdminDashboard
