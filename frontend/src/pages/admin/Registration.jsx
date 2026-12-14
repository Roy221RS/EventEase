import { useEffect, useState } from 'react'
import { Search, Eye, X } from 'lucide-react'
import api from '../../api/client.js'
import { formatDateTime, getMessage } from '../../utils/formatters.js'

function Registrations() {
  const [events, setEvents] = useState([])
  const [selectedEvent, setSelectedEvent] = useState('')
  const [registrations, setRegistrations] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selectedRegistration, setSelectedRegistration] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const res = await api.get('/admin/events')
        const list = res.data?.data || []
        if (mounted) {
          setEvents(list)
          const published = list.find((event) => event.status === 'published') || list[0]
          if (published) setSelectedEvent(String(published.event_id))
        }
      } catch (err) {
        if (mounted) setError(getMessage(err, 'Unable to load events.'))
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    if (!selectedEvent) return undefined
    let mounted = true
    ;(async () => {
      try {
        const res = await api.get(`/admin/events/${selectedEvent}/registrations`)
        if (mounted) setRegistrations(res.data?.data?.registrations || [])
      } catch (err) {
        if (mounted) setError(getMessage(err, 'Unable to load registrations.'))
      }
    })()
    return () => { mounted = false }
  }, [selectedEvent])

  const visibleRegistrations = selectedEvent ? registrations : []
  const filteredRegistrations = visibleRegistrations.filter((registration) => {
    const matchesSearch = [registration.student_name, registration.student_email, registration.department]
      .join(' ').toLowerCase().includes(search.toLowerCase())
    const status = registration.registration_status === 'confirmed' ? 'Confirmed' : 'Cancelled'
    const matchesFilter = filter === 'All' || status === filter
    return matchesSearch && matchesFilter
  })

  const getStatusStyle = (status) => status === 'confirmed' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'

  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm font-medium text-violet-600">Administration / Registrations</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Event Registrations</h1>
        <p className="mt-2 text-sm text-slate-500">View registered students for each event.</p>
      </div>
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="text-sm font-semibold text-slate-800">Select Event</p><p className="mt-1 text-xs text-slate-500">Choose an event to inspect its registrations.</p></div>
        <select value={selectedEvent} onChange={(e) => setSelectedEvent(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500">
          {events.map((event) => <option key={event.event_id} value={event.event_id}>{event.title}</option>)}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Total Registrations</p><h2 className="mt-3 text-3xl font-bold">{visibleRegistrations.length}</h2></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Confirmed</p><h2 className="mt-3 text-3xl font-bold text-emerald-600">{visibleRegistrations.filter((r) => r.registration_status === 'confirmed').length}</h2></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Cancelled</p><h2 className="mt-3 text-3xl font-bold text-red-500">{visibleRegistrations.filter((r) => r.registration_status === 'cancelled').length}</h2></div>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1"><Search size={18} className="absolute left-3 top-3 text-slate-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search students..." className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-violet-500" /></div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-violet-500"><option>All</option><option>Confirmed</option><option>Cancelled</option></select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-5 py-4">Student</th><th className="px-5 py-4">Department</th><th className="px-5 py-4">Registered</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Action</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan="5" className="py-10 text-center text-slate-400">Loading...</td></tr> : filteredRegistrations.length === 0 ? <tr><td colSpan="5" className="py-10 text-center text-slate-400">No registrations found.</td></tr> : filteredRegistrations.map((registration) => (
                <tr key={registration.registration_id} className="border-t border-slate-100">
                  <td className="px-5 py-4"><p className="font-semibold text-slate-800">{registration.student_name}</p><p className="text-xs text-slate-400">{registration.student_email}</p></td>
                  <td className="px-5 py-4 text-sm text-slate-500">{registration.department}</td>
                  <td className="px-5 py-4 text-sm text-slate-500">{formatDateTime(registration.registered_at)}</td>
                  <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(registration.registration_status)}`}>{registration.registration_status === 'confirmed' ? 'Confirmed' : 'Cancelled'}</span></td>
                  <td className="px-5 py-4"><button onClick={() => setSelectedRegistration(registration)} className="rounded-lg bg-violet-50 p-2 text-violet-600"><Eye size={16} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedRegistration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6">
            <div className="flex items-center justify-between"><h2 className="text-xl font-bold">Registration Details</h2><button onClick={() => setSelectedRegistration(null)}><X size={22} /></button></div>
            <div className="mt-5 space-y-3 text-sm">
              <p><span className="font-semibold">Student:</span> {selectedRegistration.student_name}</p>
              <p><span className="font-semibold">Email:</span> {selectedRegistration.student_email}</p>
              <p><span className="font-semibold">Department:</span> {selectedRegistration.department}</p>
              <p><span className="font-semibold">Status:</span> {selectedRegistration.registration_status}</p>
              <p><span className="font-semibold">Attendance:</span> {selectedRegistration.attendance_status || 'Not marked'}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Registrations
