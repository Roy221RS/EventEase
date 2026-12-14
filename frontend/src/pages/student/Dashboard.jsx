import {
  CalendarDays,
  ClipboardList,
  CheckCircle2,
  Clock,
  ArrowRight,
  MapPin,
  Sparkles,
  TrendingUp,
  CalendarCheck,
} from 'lucide-react'

import { useNavigate } from 'react-router-dom'
import Card from '../../components/common/card.jsx'
import Badge from '../../components/common/Badge.jsx'
import Button from '../../components/common/button.jsx'

const stats = [
  {
    title: 'Available Events',
    value: '24',
    subtitle: 'Explore what’s happening',
    icon: CalendarDays,
    color: 'bg-violet-50 text-violet-600',
  },
  {
    title: 'My Registrations',
    value: '08',
    subtitle: 'Events you signed up for',
    icon: ClipboardList,
    color: 'bg-blue-50 text-blue-600',
  },
  {
    title: 'Events Attended',
    value: '05',
    subtitle: 'Experiences completed',
    icon: CheckCircle2,
    color: 'bg-emerald-50 text-emerald-600',
  },
]

const events = [
  {
    title: 'Tech Innovation Summit',
    category: 'Technology',
    date: '18 December 2026',
    venue: 'Main Auditorium',
    status: 'Registered',
  },
  {
    title: 'Design Thinking Workshop',
    category: 'Workshop',
    date: '21 December 2026',
    venue: 'Seminar Hall',
    status: 'Open',
  },
  {
    title: 'Annual Cultural Fest',
    category: 'Cultural',
    date: '26 December 2026',
    venue: 'College Ground',
    status: 'Registered',
  },
]

function Dashboard() {
  const navigate = useNavigate()

  return (
    <div className="space-y-9">

      {/* Welcome Section */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
            <Sparkles size={14} />
            Your campus experience starts here
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Make every moment count.
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-500 sm:text-base">
            Discover exciting events, meet new people and make the most of your campus life.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
          <CalendarCheck size={17} className="text-violet-600" />
          December 2026
        </div>
      </section>

      {/* Statistics */}
      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <Card key={stat.title} className="group border border-slate-200/80 bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/50">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    {stat.title}
                  </p>

                  <h2 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900">
                    {stat.value}
                  </h2>

                  <p className="mt-2 text-xs text-slate-400">
                    {stat.subtitle}
                  </p>
                </div>

                <div className={`rounded-2xl p-3.5 transition-transform duration-200 group-hover:scale-110 ${stat.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </Card>
          )
        })}
      </section>

      {/* Explore Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 via-violet-600 to-indigo-600 p-7 text-white shadow-xl shadow-violet-200/50 sm:p-10">
        <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border-[40px] border-white/10" />
        <div className="pointer-events-none absolute -bottom-32 right-40 h-64 w-64 rounded-full bg-white/5" />

        <div className="relative z-10 flex flex-col justify-between gap-7 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-violet-200">
              <Sparkles size={16} />
              DISCOVER SOMETHING NEW
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Your next great experience is waiting.
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-violet-100">
              From technical workshops to cultural celebrations, find events that match your interests.
            </p>
          </div>

          <Button
            variant="secondary"
            className="w-fit shrink-0 rounded-xl px-5 py-3 font-semibold shadow-lg"
            onClick={() => navigate('/student/events')}
          >
            Explore Events <ArrowRight size={17} className="ml-2 inline" />
          </Button>
        </div>
      </section>

      {/* Upcoming Events */}
      <section>
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
              Upcoming Events
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Don't miss what's happening around your campus.
            </p>
          </div>

          <button
            onClick={() => navigate('/student/events')}
            className="hidden items-center gap-2 text-sm font-bold text-violet-600 transition hover:text-violet-800 sm:flex"
          >
            View all <ArrowRight size={16} />
          </button>
        </div>

        <div className="space-y-4">
          {events.map((event) => (
            <Card
              key={event.title}
              className="border border-slate-200/80 bg-white p-5 transition-all duration-200 hover:border-violet-200 hover:shadow-md sm:p-6"
            >
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <Badge variant="info">{event.category}</Badge>

                  <h3 className="mt-3 text-base font-bold text-slate-900 sm:text-lg">
                    {event.title}
                  </h3>

                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-500 sm:text-sm">
                    <span className="flex items-center gap-2">
                      <Clock size={15} className="text-violet-500" />
                      {event.date}
                    </span>

                    <span className="flex items-center gap-2">
                      <MapPin size={15} className="text-violet-500" />
                      {event.venue}
                    </span>
                  </div>
                </div>

                <div className="shrink-0">
                  <Badge variant={event.status === 'Registered' ? 'success' : 'warning'}>
                    {event.status}
                  </Badge>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <button
          onClick={() => navigate('/student/events')}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-600 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 sm:hidden"
        >
          View all events <ArrowRight size={16} />
        </button>
      </section>

    </div>
  )
}

export default Dashboard