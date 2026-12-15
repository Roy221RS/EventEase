import { useCallback, useEffect, useState } from 'react'
import { Plus, Search, Pencil, Trash2, X, Building2 } from 'lucide-react'
import api from '../../api/client.js'
import { getMessage } from '../../utils/formatters.js'

function Venues() {
  const [venues, setVenues] = useState([])
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingVenue, setEditingVenue] = useState(null)
  const [form, setForm] = useState({ venue_name: '', location: '', capacity: '' })
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const res = await api.get('/admin/venues')
    setVenues(res.data?.data || [])
  }, [])

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        setLoading(true)
        await load()
      } catch (err) {
        if (mounted) setError(getMessage(err, 'Unable to load venues.'))
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [load])

  const openAddModal = () => {
    setEditingVenue(null)
    setForm({ venue_name: '', location: '', capacity: '' })
    setError('')
    setShowModal(true)
  }

  const openEditModal = (venue) => {
    setEditingVenue(venue)
    setForm({ venue_name: venue.venue_name, location: venue.location, capacity: venue.capacity })
    setError('')
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const payload = { ...form, capacity: Number(form.capacity) }
    try {
      if (editingVenue) {
        const res = await api.patch(`/admin/venues/${editingVenue.venue_id}`, payload)
        setNotice(res.data?.message || 'Venue updated.')
      } else {
        const res = await api.post('/admin/venues', payload)
        setNotice(res.data?.message || 'Venue created.')
      }
      await load()
      setShowModal(false)
    } catch (err) {
      setError(getMessage(err, 'Unable to save venue.'))
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this venue?')) return
    setError('')
    try {
      const res = await api.delete(`/admin/venues/${id}`)
      setNotice(res.data?.message || 'Venue deleted.')
      await load()
    } catch (err) {
      setError(getMessage(err, 'Unable to delete venue.'))
    }
  }

  const filteredVenues = venues.filter((venue) =>
    `${venue.venue_name} ${venue.location}`.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-violet-600">Administration / Venues</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Venues</h1>
          <p className="mt-2 text-sm text-slate-500">Manage event spaces and seating capacity.</p>
        </div>
        <button onClick={openAddModal} className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"><Plus size={18} /> Add Venue</button>
      </div>

      {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <Building2 className="text-violet-600" size={22} />
        <p className="mt-4 text-sm text-slate-500">Total Venues</p>
        <h2 className="mt-1 text-3xl font-bold">{venues.length}</h2>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="relative max-w-md">
          <Search size={18} className="absolute left-3 top-3 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search venues..." className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-violet-500" />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-5 py-4">Venue</th><th className="px-5 py-4">Location</th><th className="px-5 py-4">Capacity</th><th className="px-5 py-4">Actions</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan="4" className="py-10 text-center text-slate-400">Loading venues...</td></tr> : filteredVenues.length === 0 ? <tr><td colSpan="4" className="py-10 text-center text-slate-400">No venues found.</td></tr> : filteredVenues.map((venue) => (
                <tr key={venue.venue_id} className="border-t border-slate-100">
                  <td className="px-5 py-4 font-semibold text-slate-800">{venue.venue_name}</td>
                  <td className="px-5 py-4 text-sm text-slate-500">{venue.location}</td>
                  <td className="px-5 py-4 text-sm font-semibold">{venue.capacity}</td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => openEditModal(venue)} className="rounded-lg bg-violet-50 p-2 text-violet-600"><Pencil size={16} /></button>
                      <button onClick={() => handleDelete(venue.venue_id)} className="rounded-lg bg-red-50 p-2 text-red-500"><Trash2 size={16} /></button>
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
          <form onSubmit={handleSubmit} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">{editingVenue ? 'Edit Venue' : 'Add Venue'}</h2>
              <button type="button" onClick={() => setShowModal(false)}><X size={22} /></button>
            </div>
            <input required placeholder="Venue Name" value={form.venue_name} onChange={(e) => setForm({ ...form, venue_name: e.target.value })} className="w-full rounded-xl border p-3 text-sm outline-none focus:border-violet-500" />
            <input required placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full rounded-xl border p-3 text-sm outline-none focus:border-violet-500" />
            <input required type="number" min="1" placeholder="Capacity" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="w-full rounded-xl border p-3 text-sm outline-none focus:border-violet-500" />
            {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
            <button className="w-full rounded-xl bg-violet-600 py-3 font-semibold text-white hover:bg-violet-700">Save Venue</button>
          </form>
        </div>
      )}
    </div>
  )
}

export default Venues
