import { useCallback, useEffect, useState } from 'react'
import { Search, CalendarDays, MapPin, Users, ArrowRight } from 'lucide-react'
import Card from '../../components/common/card'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/button'
import api from '../../api/client.js'
import { formatDateTime, getMessage } from '../../utils/formatters.js'

function Events() {
  const [events, setEvents] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyEventId, setBusyEventId] = useState(null)
  const [notice, setNotice] = useState('')
  const [registeredIds, setRegisteredIds] = useState([])

  const fetchEvents = useCallback(async () => {
    const params = {}
    if (search.trim()) params.q = search.trim()
    if (category !== 'all') params.category_id = category
    const res = await api.get('/events', { params })
    setEvents(res.data?.data || [])
  }, [search, category])

  const fetchCategories = async () => {
    try {
      const res = await api.get('/events')
      const unique = []
      const seen = new Set()
      ;(res.data?.data || []).forEach((event) => {
        if (event.category_id && !seen.has(event.category_id)) {
          seen.add(event.category_id)
          unique.push({ category_id: event.category_id, category_name: event.category_name })
        }
      })
      setCategories(unique)
    } catch {
      setCategories([])
    }
  }

  const fetchMyRegistrations = async () => {
    try {
      const res = await api.get('/student/registrations')
      setRegisteredIds(
        (res.data?.data || [])
          .filter((item) => item.registration_status === 'confirmed')
          .map((item) => item.event_id),
      )
    } catch {
      setRegisteredIds([])
    }
  }

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        await Promise.all([fetchCategories(), fetchMyRegistrations()])
      } catch (err) {
        if (mounted) setError(getMessage(err, 'Unable to load event filters.'))
      }
    })()
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        setLoading(true)
        setError('')
        await fetchEvents()
      } catch (err) {
        if (active) setError(getMessage(err, 'Unable to load events.'))
      } finally {
        if (active) setLoading(false)
      }
    }
    const timer = setTimeout(load, 250)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [fetchEvents])

  const handleRegister = async (eventId) => {
    setNotice('')
    setError('')
    setBusyEventId(eventId)
    try {
      const res = await api.post('/student/registrations', { event_id: eventId })
      setNotice(res.data?.message || 'Registration successful.')
      setRegisteredIds((prev) => [...new Set([...prev, eventId])])
      await fetchEvents()
      await fetchMyRegistrations()
    } catch (err) {
      setError(getMessage(err, 'Unable to register for this event.'))
    } finally {
      setBusyEventId(null)
    }
  }

  const visibleEvents = events

  return (
    <div className="space-y-8">
      <div>
        <Badge variant="info">Discover</Badge>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">Explore Campus Events</h1>
        <p className="mt-2 text-slate-500">Find events that interest you and reserve your spot.</p>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="flex flex-col gap-4 md:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
          <input
            type="text"
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
        >
          <option value="all">All categories</option>
          {categories.map((item) => (
            <option key={item.category_id} value={item.category_id}>{item.category_name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">Loading events...</div>
      ) : visibleEvents.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">No published events found.</div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {visibleEvents.map((event) => {
            const alreadyRegistered = registeredIds.includes(event.event_id)
            return (
              <Card key={event.event_id} className="border border-slate-200/80 bg-white p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Badge variant="info">{event.category_name || 'Event'}</Badge>
                    <h2 className="mt-3 text-xl font-bold text-slate-900">{event.title}</h2>
                    <p className="mt-2 text-sm text-slate-500">{event.description}</p>
                  </div>
                  <Badge variant={event.available_seats > 0 ? 'success' : 'danger'}>
                    {event.available_seats > 0 ? `${event.available_seats} seats` : 'Full'}
                  </Badge>
                </div>

                <div className="mt-5 flex flex-wrap gap-4 text-sm text-slate-500">
                  <span className="flex items-center gap-2"><CalendarDays size={16} /> {formatDateTime(event.starts_at)}</span>
                  <span className="flex items-center gap-2"><MapPin size={16} /> {event.venue_name || 'Venue'}</span>
                  <span className="flex items-center gap-2"><Users size={16} /> {event.registered_count}/{event.max_capacity}</span>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-xs text-slate-400">{formatDateTime(event.ends_at)}</span>
                  <Button
                    onClick={() => handleRegister(event.event_id)}
                    disabled={busyEventId === event.event_id || alreadyRegistered || event.available_seats <= 0}
                  >
                    {alreadyRegistered
                      ? 'Registered'
                      : busyEventId === event.event_id
                        ? 'Registering...'
                        : event.available_seats <= 0
                          ? 'Event Full'
                          : 'Register'} <ArrowRight size={16} className="ml-2 inline" />
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Events
