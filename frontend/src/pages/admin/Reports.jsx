import { useEffect, useState } from 'react'
import { CalendarDays, Users, Ticket, TrendingUp, Download } from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import Card from '../../components/common/card.jsx'
import api from '../../api/client.js'
import { getMessage } from '../../utils/formatters.js'

const COLORS = ['#7c3aed', '#f59e0b', '#ef4444', '#10b981', '#3b82f6']

function Reports() {
  const [reports, setReports] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const res = await api.get('/admin/reports')
        if (mounted) setReports(res.data?.data || null)
      } catch (err) {
        if (mounted) setError(getMessage(err, 'Unable to load reports.'))
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [])

  if (loading) return <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">Loading reports...</div>
  if (error) return <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">{error}</div>

  const popular = reports?.popular_events || []
  const departments = reports?.registrations_by_department || []
  const attendance = reports?.attendance_percentage || []
  const feedback = reports?.average_feedback || []
  const upcoming = reports?.upcoming_events_with_remaining_seats || []
  const emptyEvents = reports?.events_with_no_registrations || []

  const popularChart = popular.map((item) => ({
    name: item.title.length > 14 ? `${item.title.slice(0, 14)}…` : item.title,
    registrations: Number(item.confirmed_registrations || 0),
  }))
  const departmentChart = departments.map((item) => ({ name: item.department, value: Number(item.confirmed_registrations || 0) }))
  const feedbackChart = feedback.map((item) => ({ name: item.title.length > 12 ? `${item.title.slice(0, 12)}…` : item.title, rating: Number(item.average_rating || 0) }))

  const handleExport = () => {
    const rows = [
      ['Report', 'Name', 'Value'],
      ...popular.map((item) => ['Popular Event', item.title, item.confirmed_registrations]),
      ...departments.map((item) => ['Registrations by Department', item.department, item.confirmed_registrations]),
      ...feedback.map((item) => ['Average Feedback', item.title, item.average_rating]),
    ]
    const content = rows.map((row) => row.join(',')).join('\n')
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'eventease-reports.csv'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-violet-600">Administration / Reports</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Reports & Analytics</h1>
          <p className="mt-2 text-sm text-slate-500">Live SQL report data from the EventEase database.</p>
        </div>
        <button onClick={handleExport} className="flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"><Download size={16} /> Export CSV</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Top Event Registrations</p><h2 className="mt-3 text-3xl font-bold text-violet-600">{popular[0]?.confirmed_registrations || 0}</h2></Card>
        <Card className="border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Departments</p><h2 className="mt-3 text-3xl font-bold text-blue-600">{departments.length}</h2></Card>
        <Card className="border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Completed Events</p><h2 className="mt-3 text-3xl font-bold text-emerald-600">{attendance.length}</h2></Card>
        <Card className="border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Upcoming With Seats</p><h2 className="mt-3 text-3xl font-bold text-orange-600">{upcoming.length}</h2></Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2"><TrendingUp size={20} className="text-violet-600" /><h2 className="text-lg font-bold">Most Popular Events</h2></div>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={popularChart} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="registrations" fill="#7c3aed" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2"><Users size={20} className="text-blue-600" /><h2 className="text-lg font-bold">Registrations by Department</h2></div>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={departmentChart} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                  {departmentChart.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip /><Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2"><CalendarDays size={20} className="text-emerald-600" /><h2 className="text-lg font-bold">Attendance % (Completed Events)</h2></div>
          <div className="mt-5 space-y-3">
            {attendance.map((item) => (
              <div key={item.event_id} className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
                <div><p className="font-semibold text-slate-800">{item.title}</p><p className="text-xs text-slate-400">{item.present_count}/{item.confirmed_registrations} present</p></div>
                <span className="text-lg font-bold text-emerald-600">{item.attendance_percentage}%</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2"><Ticket size={20} className="text-orange-600" /><h2 className="text-lg font-bold">Average Feedback Rating</h2></div>
          <div className="mt-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={feedbackChart} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 5]} />
                <Tooltip />
                <Bar dataKey="rating" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold">Upcoming Events With Remaining Seats</h2>
          <div className="mt-5 space-y-3">
            {upcoming.map((item) => (
              <div key={item.event_id} className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div><p className="font-semibold text-slate-800">{item.title}</p><p className="text-xs text-slate-400">{item.category_name}</p></div>
                <span className="font-bold text-violet-600">{item.remaining_seats} seats</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold">Events With No Registrations</h2>
          <div className="mt-5 space-y-3">
            {emptyEvents.length === 0 ? <p className="text-sm text-slate-400">No events without registrations.</p> : emptyEvents.map((item) => (
              <div key={item.event_id} className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div><p className="font-semibold text-slate-800">{item.title}</p><p className="text-xs text-slate-400">{item.category_name}</p></div>
                <span className="text-xs font-semibold uppercase text-slate-500">{item.status}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

export default Reports
