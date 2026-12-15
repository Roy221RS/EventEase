import { useEffect, useState } from 'react'
import { Search, CheckCircle, XCircle } from 'lucide-react'
import api from '../../api/client.js'
import { getMessage } from '../../utils/formatters.js'

function Attendance() {
  const [events, setEvents] = useState([])
  const [selectedEvent, setSelectedEvent] = useState('')
  const [registrations, setRegistrations] = useState([])
  const [search, setSearch] = useState('')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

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
        if (mounted) setRegistrations((res.data?.data?.registrations || []).filter((item) => item.registration_status === 'confirmed'))
      } catch (err) {
        if (mounted) setError(getMessage(err, 'Unable to load registrations.'))
      }
    })()
    return () => { mounted = false }
  }, [selectedEvent])

  const visibleRegistrations = selectedEvent ? registrations : []
  const filteredStudents = visibleRegistrations.filter((item) =>
    `${item.student_name} ${item.student_email}`.toLowerCase().includes(search.toLowerCase()),
  )
  const presentCount = visibleRegistrations.filter((r) => r.attendance_status === 'present').length
  const absentCount = visibleRegistrations.filter((r) => r.attendance_status === 'absent').length
  const percentage = visibleRegistrations.length ? Math.round((presentCount / visibleRegistrations.length) * 100) : 0

  const markAttendance = async (id, status) => {
    setError('')
    setSaved(false)
    try {
      const res = await api.post(`/admin/registrations/${id}/attendance`, { attendance_status: status })
      setRegistrations((prev) => prev.map((item) => item.registration_id === id ? { ...item, attendance_status: res.data?.data?.attendance_status || status } : item))
      setSaved(true)
    } catch (err) {
      setError(getMessage(err, 'Unable to mark attendance.'))
    }
  }

  const markAllPresent = async () => {
    setError('')
    try {
      for (const item of registrations) {
        if (item.attendance_status !== 'present') {
          await api.post(`/admin/registrations/${item.registration_id}/attendance`, { attendance_status: 'present' })
        }
      }
      setRegistrations((prev) => prev.map((item) => ({ ...item, attendance_status: 'present' })))
      setSaved(true)
    } catch (err) {
      setError(getMessage(err, 'Unable to mark all as present.'))
    }
  }

  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm font-medium text-violet-600">Administration / Attendance</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Attendance Management</h1>
        <p className="mt-2 text-sm text-slate-500">Track and manage student attendance for campus events.</p>
      </div>
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {saved && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">Attendance saved.</div>}

      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="text-sm font-semibold text-slate-800">Select Event</p><p className="mt-1 text-xs text-slate-500">Choose an event to manage its attendance.</p></div>
        <select value={selectedEvent} onChange={(e) => { setSelectedEvent(e.target.value); setSaved(false) }} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500">
          {events.map((event) => <option key={event.event_id} value={event.event_id}>{event.title}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Confirmed Students</p><h2 className="mt-3 text-3xl font-bold">{visibleRegistrations.length}</h2></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Present</p><h2 className="mt-3 text-3xl font-bold text-emerald-600">{presentCount}</h2></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Absent</p><h2 className="mt-3 text-3xl font-bold text-red-500">{absentCount}</h2></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Attendance %</p><h2 className="mt-3 text-3xl font-bold text-violet-600">{percentage}%</h2></div>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-md flex-1"><Search size={18} className="absolute left-3 top-3 text-slate-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search students..." className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-violet-500" /></div>
        <button onClick={markAllPresent} className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"><CheckCircle size={16} /> Mark All Present</button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-5 py-4">Student</th><th className="px-5 py-4">Department</th><th className="px-5 py-4">Registration</th><th className="px-5 py-4">Attendance</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan="4" className="py-10 text-center text-slate-400">Loading...</td></tr> : filteredStudents.length === 0 ? <tr><td colSpan="4" className="py-10 text-center text-slate-400">No confirmed registrations found.</td></tr> : filteredStudents.map((item) => (
                <tr key={item.registration_id} className="border-t border-slate-100">
                  <td className="px-5 py-4"><p className="font-semibold text-slate-800">{item.student_name}</p><p className="text-xs text-slate-400">{item.student_email}</p></td>
                  <td className="px-5 py-4 text-sm text-slate-500">{item.department}</td>
                  <td className="px-5 py-4 text-sm text-slate-500">#{item.registration_id}</td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => markAttendance(item.registration_id, 'present')} className={`rounded-lg p-2 ${item.attendance_status === 'present' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-600'}`}><CheckCircle size={16} /></button>
                      <button onClick={() => markAttendance(item.registration_id, 'absent')} className={`rounded-lg p-2 ${item.attendance_status === 'absent' ? 'bg-red-600 text-white' : 'bg-red-50 text-red-500'}`}><XCircle size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Attendance
