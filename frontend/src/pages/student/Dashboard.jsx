import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CalendarDays,
  ClipboardList,
  CheckCircle2,
  Clock,
  ArrowRight,
  MapPin,
  Sparkles,
  CalendarCheck,
} from 'lucide-react'
import Card from '../../components/common/card.jsx'
import Badge from '../../components/common/Badge.jsx'
import Button from '../../components/common/button.jsx'
import api from '../../api/client.js'
import { formatDateTime, getMessage } from '../../utils/formatters.js'
import { getStoredUser } from '../../utils/auth.js'

function Dashboard() {
  const navigate = useNavigate()
  const user = getStoredUser()
  const [events, setEvents] = useState([])
  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        setLoading(true)
        const [eventRes, regRes] = await Promise.all([
          api.get('/events'),
          api.get('/student/registrations'),
        ])
        if (mounted) {
          setEvents(eventRes.data?.data || [])
          setRegistrations(regRes.data?.data || [])
        }
      } catch (err) {
        if (mounted) setError(getMessage(err, 'Unable to load dashboard data.'))
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [])

  const activeRegistrations = registrations.filter((item) => item.registration_status === 'confirmed')
  const attendedCount = registrations.filter((item) => item.attendance_status === 'present').length
  const registeredEventIds = new Set(activeRegistrations.map((item) => item.event_id))
  const upcoming = events.slice(0, 3)

  const stats = [
    { title: 'Available Events', value: events.length, subtitle: 'Explore what’s happening', icon: CalendarDays, color: 'bg-violet-50 text-violet-600' },
    { title: 'My Registrations', value: activeRegistrations.length, subtitle: 'Events you signed up for', icon: ClipboardList, color: 'bg-blue-50 text-blue-600' },
    { title: 'Events Attended', value: attendedCount, subtitle: 'Experiences completed', icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-600' },
  ]

  return (
    <div className="space-y-9">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
            <Sparkles size={14} /> {user?.full_name ? `Welcome, ${user.full_name.split(' ')[0]}` : 'Your campus experience starts here'}
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Make every moment count.</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-500 sm:text-base">Discover exciting events, meet new people and make the most of your campus life.</p>
        </div>
        <div className="flex items-center gap-2 text-sm font-medium text-slate-500"><CalendarCheck size={17} className="text-violet-600" /> Live campus data</div>
      </section>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className="group border border-slate-200/80 bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/50">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500">{stat.title}</p>
                  <h2 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900">{loading ? '…' : stat.value}</h2>
                  <p className="mt-2 text-xs text-slate-400">{stat.subtitle}</p>
                </div>
                <div className={`rounded-2xl p-3.5 transition-transform duration-200 group-hover:scale-110 ${stat.color}`}><Icon size={23} /></div>
              </div>
            </Card>
          )
        })}
      </section>

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 via-violet-600 to-indigo-600 p-7 text-white shadow-xl shadow-violet-200/50 sm:p-10">
        <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border-[40px] border-white/10" />
        <div className="relative z-10 flex flex-col justify-between gap-7 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-violet-200"><Sparkles size={16} /> DISCOVER SOMETHING NEW</div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Your next great experience is waiting.</h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-violet-100">From technical workshops to cultural celebrations, find events that match your interests.</p>
          </div>
          <Button variant="secondary" className="w-fit shrink-0 rounded-xl px-5 py-3 font-semibold shadow-lg" onClick={() => navigate('/student/events')}>Explore Events <ArrowRight size={17} className="ml-2 inline" /></Button>
        </div>
      </section>

      <section>
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900">Upcoming Events</h2>
            <p className="mt-1.5 text-sm text-slate-500">Don't miss what's happening around your campus.</p>
          </div>
          <button onClick={() => navigate('/student/events')} className="hidden items-center gap-2 text-sm font-bold text-violet-600 transition hover:text-violet-800 sm:flex">View all <ArrowRight size={16} /></button>
        </div>
        <div className="space-y-4">
          {loading ? <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-400">Loading events...</div> : upcoming.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-400">No upcoming events.</div> : upcoming.map((event) => (
            <Card key={event.event_id} className="border border-slate-200/80 bg-white p-5 transition-all duration-200 hover:border-violet-200 hover:shadow-md sm:p-6">
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <Badge variant="info">{event.category_name || 'Event'}</Badge>
                  <h3 className="mt-3 text-base font-bold text-slate-900 sm:text-lg">{event.title}</h3>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-500 sm:text-sm">
                    <span className="flex items-center gap-2"><Clock size={15} className="text-violet-500" /> {formatDateTime(event.starts_at)}</span>
                    <span className="flex items-center gap-2"><MapPin size={15} className="text-violet-500" /> {event.venue_name || 'Venue'}</span>
                  </div>
                </div>
                <div className="shrink-0">
                  <Badge variant={registeredEventIds.has(event.event_id) ? 'success' : event.available_seats > 0 ? 'warning' : 'danger'}>
                    {registeredEventIds.has(event.event_id) ? 'Registered' : event.available_seats > 0 ? `${event.available_seats} seats` : 'Full'}
                  </Badge>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}

export default Dashboard
