import { useCallback, useEffect, useState } from 'react'
import { Plus, Search, Pencil, Trash2, X } from 'lucide-react'
import api from '../../api/client.js'
import { formatDateTime, getMessage } from '../../utils/formatters.js'

function Events() {
  const [events, setEvents] = useState([])
  const [categories, setCategories] = useState([])
  const [venues, setVenues] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [editingEvent, setEditingEvent] = useState(null)
  const [form, setForm] = useState({
    title: '', description: '', category_id: '', venue_id: '', starts_at: '', ends_at: '', max_capacity: '', status: 'draft',
  })
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const [eventRes, catRes, venueRes] = await Promise.all([
      api.get('/admin/events'),
      api.get('/admin/categories'),
      api.get('/admin/venues'),
    ])
    setEvents(eventRes.data?.data || [])
    setCategories(catRes.data?.data || [])
    setVenues(venueRes.data?.data || [])
  }, [])

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        setLoading(true)
        await load()
      } catch (err) {
        if (mounted) setError(getMessage(err, 'Unable to load events.'))
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [load])

  const toLocalInput = (value) => {
    if (!value) return ''
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return ''
    const pad = (n) => String(n).padStart(2, '0')
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
  }

  const openCreateModal = () => {
    setEditingEvent(null)
    setForm({ title: '', description: '', category_id: categories[0]?.category_id || '', venue_id: venues[0]?.venue_id || '', starts_at: '', ends_at: '', max_capacity: '', status: 'draft' })
    setError('')
    setShowModal(true)
  }

  const openEditModal = (event) => {
    setEditingEvent(event)
    setForm({
      title: event.title,
      description: event.description || '',
      category_id: event.category_id,
      venue_id: event.venue_id,
      starts_at: toLocalInput(event.starts_at),
      ends_at: toLocalInput(event.ends_at),
      max_capacity: event.max_capacity,
      status: event.status,
    })
    setError('')
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const payload = {
      ...form,
      category_id: Number(form.category_id),
      venue_id: Number(form.venue_id),
      max_capacity: Number(form.max_capacity),
      starts_at: new Date(form.starts_at).toISOString(),
      ends_at: new Date(form.ends_at).toISOString(),
    }
    try {
      if (editingEvent) {
        const res = await api.patch(`/admin/events/${editingEvent.event_id}`, payload)
        setNotice(res.data?.message || 'Event updated.')
      } else {
        const res = await api.post('/admin/events', payload)
        setNotice(res.data?.message || 'Event created.')
      }
      await load()
      setShowModal(false)
    } catch (err) {
      setError(getMessage(err, 'Unable to save event.'))
    }
  }

  const deleteEvent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return
    setError('')
    try {
      const res = await api.delete(`/admin/events/${id}`)
      setNotice(res.data?.message || 'Event deleted.')
      await load()
    } catch (err) {
      setError(getMessage(err, 'Unable to delete event.'))
    }
  }

  const filteredEvents = events.filter((event) => {
    const matchesSearch = `${event.title} ${event.category_name || ''} ${event.venue_name || ''}`.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = filter === 'All' || event.status === filter.toLowerCase()
    return matchesSearch && matchesFilter
  })

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-violet-600">Administration / Events</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Manage Events</h1>
          <p className="mt-2 text-sm text-slate-500">Create, publish, and manage campus events.</p>
        </div>
        <button onClick={openCreateModal} className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"><Plus size={18} /> Add Event</button>
      </div>

      {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-3 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search events..." className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-violet-500" />
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-violet-500">
          <option>All</option><option>Published</option><option>Draft</option><option>Completed</option><option>Cancelled</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-5 py-4">Event</th><th className="px-5 py-4">Date</th><th className="px-5 py-4">Venue</th><th className="px-5 py-4">Registrations</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Actions</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan="6" className="py-10 text-center text-slate-400">Loading events...</td></tr> : filteredEvents.length === 0 ? <tr><td colSpan="6" className="py-10 text-center text-slate-400">No events found.</td></tr> : filteredEvents.map((event) => (
                <tr key={event.event_id} className="border-t border-slate-100">
                  <td className="px-5 py-4"><p className="font-semibold text-slate-800">{event.title}</p><p className="text-xs text-slate-400">{event.category_name}</p></td>
                  <td className="px-5 py-4 text-sm text-slate-500">{formatDateTime(event.starts_at)}</td>
                  <td className="px-5 py-4 text-sm text-slate-500">{event.venue_name}</td>
                  <td className="px-5 py-4 text-sm font-semibold">{event.registered_count}/{event.max_capacity}</td>
                  <td className="px-5 py-4"><span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold capitalize text-violet-700">{event.status}</span></td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => openEditModal(event)} className="rounded-lg bg-violet-50 p-2 text-violet-600"><Pencil size={16} /></button>
                      <button onClick={() => deleteEvent(event.event_id)} className="rounded-lg bg-red-50 p-2 text-red-500"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={handleSubmit} className="max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">{editingEvent ? 'Edit Event' : 'Add Event'}</h2>
              <button type="button" onClick={() => setShowModal(false)}><X size={22} /></button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="sm:col-span-2 text-sm">Title<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1 w-full rounded-xl border p-3 outline-none focus:border-violet-500" /></label>
              <label className="sm:col-span-2 text-sm">Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1 w-full rounded-xl border p-3 outline-none focus:border-violet-500" /></label>
              <label className="text-sm">Category<select required value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="mt-1 w-full rounded-xl border p-3 outline-none focus:border-violet-500"><option value="">Select category</option>{categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}</select></label>
              <label className="text-sm">Venue<select required value={form.venue_id} onChange={(e) => setForm({ ...form, venue_id: e.target.value })} className="mt-1 w-full rounded-xl border p-3 outline-none focus:border-violet-500"><option value="">Select venue</option>{venues.map((v) => <option key={v.venue_id} value={v.venue_id}>{v.venue_name}</option>)}</select></label>
              <label className="text-sm">Starts At<input required type="datetime-local" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} className="mt-1 w-full rounded-xl border p-3 outline-none focus:border-violet-500" /></label>
              <label className="text-sm">Ends At<input required type="datetime-local" value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} className="mt-1 w-full rounded-xl border p-3 outline-none focus:border-violet-500" /></label>
              <label className="text-sm">Max Capacity<input required type="number" min="1" value={form.max_capacity} onChange={(e) => setForm({ ...form, max_capacity: e.target.value })} className="mt-1 w-full rounded-xl border p-3 outline-none focus:border-violet-500" /></label>
              <label className="text-sm">Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="mt-1 w-full rounded-xl border p-3 outline-none focus:border-violet-500"><option value="draft">Draft</option><option value="published">Published</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></label>
            </div>
            {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
            <button className="w-full rounded-xl bg-violet-600 py-3 font-semibold text-white hover:bg-violet-700">Save Event</button>
          </form>
        </div>
      )}
    </div>
  )
}

export default Events
