import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, MapPin, Ticket, XCircle } from 'lucide-react'
import Card from '../../components/common/card'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/button'
import api from '../../api/client.js'
import { formatDateTime, getMessage } from '../../utils/formatters.js'

function Registrations() {
  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(async () => {
    const res = await api.get('/student/registrations')
    setRegistrations(res.data?.data || [])
  }, [])

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        setLoading(true)
        await load()
      } catch (err) {
        if (mounted) setError(getMessage(err, 'Unable to load registrations.'))
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [load])

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this registration?')) return
    setError('')
    setNotice('')
    setBusyId(id)
    try {
      const res = await api.patch(`/student/registrations/${id}/cancel`)
      setNotice(res.data?.message || 'Registration cancelled.')
      await load()
    } catch (err) {
      setError(getMessage(err, 'Unable to cancel registration.'))
    } finally {
      setBusyId(null)
    }
  }

  const handleReRegister = async (eventId) => {
    setError('')
    setNotice('')
    setBusyId(eventId)
    try {
      const res = await api.post('/student/registrations', { event_id: eventId })
      setNotice(res.data?.message || 'Registration successful.')
      await load()
    } catch (err) {
      setError(getMessage(err, 'Unable to re-register.'))
    } finally {
      setBusyId(null)
    }
  }

  const activeCount = registrations.filter((item) => item.registration_status === 'confirmed').length

  return (
    <div className="space-y-8">
      <div>
        <Badge variant="info">Your Activity</Badge>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">My Registrations</h1>
        <p className="mt-2 text-slate-500">Keep track of the events you've signed up for.</p>
      </div>

      {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-5 md:grid-cols-3">
        <Card><p className="text-sm text-slate-500">Total Registrations</p><h2 className="mt-3 text-3xl font-bold">{registrations.length}</h2></Card>
        <Card><p className="text-sm text-slate-500">Active Registrations</p><h2 className="mt-3 text-3xl font-bold text-emerald-600">{activeCount}</h2></Card>
        <Card><p className="text-sm text-slate-500">Cancelled</p><h2 className="mt-3 text-3xl font-bold text-red-500">{registrations.length - activeCount}</h2></Card>
      </div>

      <div>
        <h2 className="mb-5 text-xl font-bold">Registration History</h2>
        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">Loading registrations...</div>
        ) : registrations.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">No registrations yet.</div>
        ) : (
          <div className="space-y-4">
            {registrations.map((item) => (
              <Card key={item.registration_id} className="border border-slate-200/80 bg-white p-5">
                <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-lg font-bold text-slate-900">{item.event_title}</h3>
                      <Badge variant={item.registration_status === 'confirmed' ? 'success' : 'danger'}>
                        {item.registration_status === 'confirmed' ? 'Confirmed' : 'Cancelled'}
                      </Badge>
                      {item.attendance_status && <Badge variant={item.attendance_status === 'present' ? 'success' : 'warning'}>{item.attendance_status}</Badge>}
                      {item.feedback_rating && <Badge variant="info">Feedback {item.feedback_rating}/5</Badge>}
                    </div>
                    <p className="mt-2 text-sm text-slate-400">Registration #{item.registration_id}</p>
                    <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                      <span className="flex items-center gap-2"><CalendarDays size={15} /> {formatDateTime(item.starts_at)}</span>
                      <span className="flex items-center gap-2"><MapPin size={15} /> {item.venue_name || 'Venue'}</span>
                      <span className="flex items-center gap-2"><Ticket size={15} /> {item.category_name || 'Event'}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    {item.registration_status === 'confirmed' ? (
                      <Button variant="outline" onClick={() => handleCancel(item.registration_id)} disabled={busyId === item.registration_id}>
                        <XCircle size={16} className="mr-2 inline" /> Cancel
                      </Button>
                    ) : (
                      <Button onClick={() => handleReRegister(item.event_id)} disabled={busyId === item.event_id}>
                        Re-register
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Registrations
