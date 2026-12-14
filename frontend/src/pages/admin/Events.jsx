import { useState } from 'react'
import {
  Plus,
  Search,
  CalendarDays,
  MapPin,
  Users,
  Pencil,
  Trash2,
  X,
} from 'lucide-react'

const initialEvents = [
  {
    id: 1,
    name: 'Tech Innovators Summit',
    category: 'Technology',
    date: '2026-12-18',
    venue: 'Main Auditorium',
    registrations: 245,
    status: 'Published',
  },
  {
    id: 2,
    name: 'Cultural Fest 2026',
    category: 'Cultural',
    date: '2026-12-22',
    venue: 'College Ground',
    registrations: 380,
    status: 'Published',
  },
  {
    id: 3,
    name: 'AI & ML Workshop',
    category: 'Workshop',
    date: '2026-12-26',
    venue: 'Seminar Hall',
    registrations: 96,
    status: 'Draft',
  },
]

function Events() {
  const [events, setEvents] = useState(initialEvents)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [editingEvent, setEditingEvent] = useState(null)

  const [form, setForm] = useState({
    name: '',
    category: 'Technology',
    date: '',
    venue: '',
    status: 'Draft',
  })

  const filteredEvents = events.filter((event) => {
    const matchesSearch = event.name
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesFilter =
      filter === 'All' || event.status === filter

    return matchesSearch && matchesFilter
  })

  const openCreateModal = () => {
    setEditingEvent(null)
    setForm({
      name: '',
      category: 'Technology',
      date: '',
      venue: '',
      status: 'Draft',
    })
    setShowModal(true)
  }

  const openEditModal = (event) => {
    setEditingEvent(event)
    setForm({
      name: event.name,
      category: event.category,
      date: event.date,
      venue: event.venue,
      status: event.status,
    })
    setShowModal(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (editingEvent) {
      setEvents(events.map((event) =>
        event.id === editingEvent.id
          ? { ...event, ...form }
          : event
      ))
    } else {
      setEvents([
        ...events,
        {
          id: Date.now(),
          ...form,
          registrations: 0,
        },
      ])
    }

    setShowModal(false)
  }

  const deleteEvent = (id) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      setEvents(events.filter((event) => event.id !== id))
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-8">

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-violet-600">
            EVENT MANAGEMENT
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Manage Events
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Create, update and manage campus events.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
        >
          <Plus size={18} />
          Create Event
        </button>
      </div>

      {/* Stats */}
      <div className="mb-7 grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Total Events', value: events.length, icon: CalendarDays },
          {
            label: 'Published',
            value: events.filter(e => e.status === 'Published').length,
            icon: Users,
          },
          {
            label: 'Drafts',
            value: events.filter(e => e.status === 'Draft').length,
            icon: Pencil,
          },
        ].map((item) => {
          const Icon = item.icon

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{item.label}</p>
                <Icon size={20} className="text-violet-600" />
              </div>

              <h2 className="mt-3 text-3xl font-bold text-slate-900">
                {item.value}
              </h2>
            </div>
          )
        })}
      </div>

      {/* Search and Filter */}
      <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search
            size={18}
            className="absolute left-3 top-3 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-violet-500"
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none"
        >
          <option value="All">All Events</option>
          <option value="Published">Published</option>
          <option value="Draft">Draft</option>
        </select>
      </div>

      {/* Events Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-5">
          <h2 className="font-bold text-slate-900">
            All Events
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {filteredEvents.length} events found
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-4">Event</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Venue</th>
                <th className="px-5 py-4">Registrations</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredEvents.map((event) => (
                <tr
                  key={event.id}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-800">
                      {event.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {event.category}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    {event.date}
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    <span className="flex items-center gap-1">
                      <MapPin size={14} />
                      {event.venue}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                    {event.registrations}
                  </td>

                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      event.status === 'Published'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-orange-50 text-orange-700'
                    }`}>
                      {event.status}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(event)}
                        className="rounded-lg bg-violet-50 p-2 text-violet-600 hover:bg-violet-100"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => deleteEvent(event.id)}
                        className="rounded-lg bg-red-50 p-2 text-red-500 hover:bg-red-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredEvents.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-sm text-slate-400">
                    No events found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                {editingEvent ? 'Edit Event' : 'Create New Event'}
              </h2>

              <button onClick={() => setShowModal(false)}>
                <X size={22} className="text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              <input
                required
                placeholder="Event Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-violet-500"
              />

              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none"
              >
                <option>Technology</option>
                <option>Cultural</option>
                <option>Workshop</option>
                <option>Sports</option>
                <option>Academic</option>
              </select>

              <input
                required
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none"
              />

              <input
                required
                placeholder="Venue"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-violet-500"
              />

              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none"
              >
                <option>Draft</option>
                <option>Published</option>
              </select>

              <button
                type="submit"
                className="w-full rounded-xl bg-violet-600 py-3 font-semibold text-white hover:bg-violet-700"
              >
                {editingEvent ? 'Save Changes' : 'Create Event'}
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  )
}

export default Events