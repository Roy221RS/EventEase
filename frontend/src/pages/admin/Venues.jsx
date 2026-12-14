import { useState } from 'react'
import {
  Plus,
  Search,
  MapPin,
  Users,
  Pencil,
  Trash2,
  X,
  Building2,
} from 'lucide-react'

const initialVenues = [
  {
    id: 1,
    name: 'Main Auditorium',
    location: 'Academic Block',
    capacity: 500,
    type: 'Auditorium',
  },
  {
    id: 2,
    name: 'Seminar Hall',
    location: 'Department Block',
    capacity: 150,
    type: 'Seminar Hall',
  },
  {
    id: 3,
    name: 'Open Air Theatre',
    location: 'Campus Grounds',
    capacity: 300,
    type: 'Outdoor',
  },
  {
    id: 4,
    name: 'Innovation Lab',
    location: 'Innovation Centre',
    capacity: 80,
    type: 'Laboratory',
  },
]

function Venues() {
  const [venues, setVenues] = useState(initialVenues)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingVenue, setEditingVenue] = useState(null)

  const [form, setForm] = useState({
    name: '',
    location: '',
    capacity: '',
    type: 'Auditorium',
  })

  const filteredVenues = venues.filter((venue) =>
    `${venue.name} ${venue.location} ${venue.type}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const openAddModal = () => {
    setEditingVenue(null)
    setForm({
      name: '',
      location: '',
      capacity: '',
      type: 'Auditorium',
    })
    setShowModal(true)
  }

  const openEditModal = (venue) => {
    setEditingVenue(venue)
    setForm({
      name: venue.name,
      location: venue.location,
      capacity: venue.capacity,
      type: venue.type,
    })
    setShowModal(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (
      !form.name.trim() ||
      !form.location.trim() ||
      !form.capacity ||
      Number(form.capacity) <= 0
    ) {
      alert('Please enter valid venue details.')
      return
    }

    if (editingVenue) {
      setVenues((prev) =>
        prev.map((venue) =>
          venue.id === editingVenue.id
            ? { ...venue, ...form, capacity: Number(form.capacity) }
            : venue
        )
      )
    } else {
      setVenues((prev) => [
        ...prev,
        {
          id: Date.now(),
          ...form,
          capacity: Number(form.capacity),
        },
      ])
    }

    setShowModal(false)
  }

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this venue?')) {
      setVenues((prev) => prev.filter((venue) => venue.id !== id))
    }
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-violet-600">
            Administration / Venues
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Manage Venues
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage campus locations and their seating capacities.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
        >
          <Plus size={18} />
          Add Venue
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Venues</p>
            <Building2 className="text-violet-600" size={21} />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {venues.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Capacity</p>
            <Users className="text-blue-600" size={21} />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {venues.reduce((sum, venue) => sum + venue.capacity, 0)}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Venue Types</p>
            <MapPin className="text-emerald-600" size={21} />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {new Set(venues.map((venue) => venue.type)).size}
          </h2>
        </div>
      </div>

      {/* Search */}
      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <Search size={19} className="text-slate-400" />
        <input
          type="text"
          placeholder="Search venues by name, location or type..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
        />
      </div>

      {/* Venue Cards */}
      {filteredVenues.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Building2 size={35} className="mx-auto text-slate-400" />
          <h3 className="mt-4 font-semibold text-slate-800">
            No venues found
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Try another search or add a new venue.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredVenues.map((venue) => (
            <div
              key={venue.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <Building2 size={23} />
                </div>

                <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                  {venue.type}
                </span>
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                {venue.name}
              </h3>

              <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                <MapPin size={16} />
                {venue.location}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <div>
                  <p className="text-xs text-slate-400">Seating Capacity</p>
                  <p className="mt-1 text-xl font-bold text-slate-900">
                    {venue.capacity}
                    <span className="ml-1 text-xs font-normal text-slate-500">
                      people
                    </span>
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => openEditModal(venue)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-violet-50 hover:text-violet-600"
                    title="Edit venue"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    onClick={() => handleDelete(venue.id)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-red-50 hover:text-red-600"
                    title="Delete venue"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingVenue ? 'Edit Venue' : 'Add New Venue'}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the venue details below.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Venue Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Main Auditorium"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Location
                </label>
                <input
                  type="text"
                  placeholder="e.g. Academic Block"
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Seating Capacity
                </label>
                <input
                  type="number"
                  min="1"
                  placeholder="e.g. 200"
                  value={form.capacity}
                  onChange={(e) =>
                    setForm({ ...form, capacity: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Venue Type
                </label>
                <select
                  value={form.type}
                  onChange={(e) =>
                    setForm({ ...form, type: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
                >
                  <option>Auditorium</option>
                  <option>Seminar Hall</option>
                  <option>Classroom</option>
                  <option>Laboratory</option>
                  <option>Outdoor</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700"
                >
                  {editingVenue ? 'Save Changes' : 'Add Venue'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Venues