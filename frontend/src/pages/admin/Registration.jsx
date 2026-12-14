import { useState } from 'react'
import {
  Search,
  Users,
  ClipboardList,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  X,
  CalendarDays,
} from 'lucide-react'

const initialRegistrations = [
  {
    id: 1,
    student: 'Aarav Sharma',
    email: 'aarav@gmail.com',
    usn: '1BM23CS001',
    event: 'TechFest 2026',
    date: '2026-12-20',
    registeredOn: '2026-12-10',
    status: 'Confirmed',
  },
  {
    id: 2,
    student: 'Priya Reddy',
    email: 'priya@gmail.com',
    usn: '1BM23CS015',
    event: 'Hackathon 2026',
    date: '2026-12-22',
    registeredOn: '2026-12-11',
    status: 'Pending',
  },
  {
    id: 3,
    student: 'Rahul Kumar',
    email: 'rahul@gmail.com',
    usn: '1BM23CS032',
    event: 'Cultural Night',
    date: '2026-12-25',
    registeredOn: '2026-12-12',
    status: 'Confirmed',
  },
  {
    id: 4,
    student: 'Sneha Nair',
    email: 'sneha@gmail.com',
    usn: '1BM23CS048',
    event: 'TechFest 2026',
    date: '2026-12-20',
    registeredOn: '2026-12-12',
    status: 'Cancelled',
  },
  {
    id: 5,
    student: 'Karan Mehta',
    email: 'karan@gmail.com',
    usn: '1BM23CS061',
    event: 'Photography Workshop',
    date: '2026-12-28',
    registeredOn: '2026-12-13',
    status: 'Pending',
  },
  {
    id: 6,
    student: 'Ananya Rao',
    email: 'ananya@gmail.com',
    usn: '1BM23CS074',
    event: 'Hackathon 2026',
    date: '2026-12-22',
    registeredOn: '2026-12-13',
    status: 'Confirmed',
  },
]

function Registrations() {
  const [registrations, setRegistrations] = useState(initialRegistrations)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selectedRegistration, setSelectedRegistration] = useState(null)

  const filteredRegistrations = registrations.filter((registration) => {
    const matchesSearch = [
      registration.student,
      registration.email,
      registration.usn,
      registration.event,
    ]
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesFilter =
      filter === 'All' || registration.status === filter

    return matchesSearch && matchesFilter
  })

  const updateStatus = (id, status) => {
    setRegistrations((prev) =>
      prev.map((registration) =>
        registration.id === id
          ? { ...registration, status }
          : registration
      )
    )

    if (selectedRegistration?.id === id) {
      setSelectedRegistration((prev) => ({ ...prev, status }))
    }
  }

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-emerald-50 text-emerald-700'
      case 'Pending':
        return 'bg-amber-50 text-amber-700'
      case 'Cancelled':
        return 'bg-red-50 text-red-700'
      default:
        return 'bg-slate-100 text-slate-600'
    }
  }

  const confirmed = registrations.filter(
    (r) => r.status === 'Confirmed'
  ).length

  const pending = registrations.filter(
    (r) => r.status === 'Pending'
  ).length

  const cancelled = registrations.filter(
    (r) => r.status === 'Cancelled'
  ).length

  return (
    <div className="space-y-7">
      {/* Header */}
      <div>
        <p className="text-sm font-medium text-violet-600">
          Administration / Registrations
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Manage Registrations
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          View and manage student registrations across all events.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Registrations</p>
            <ClipboardList size={21} className="text-violet-600" />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {registrations.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Confirmed</p>
            <CheckCircle size={21} className="text-emerald-600" />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {confirmed}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Pending</p>
            <Clock size={21} className="text-amber-600" />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {pending}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Cancelled</p>
            <XCircle size={21} className="text-red-600" />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {cancelled}
          </h2>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 md:flex-row">
        <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-200 px-4 py-3">
          <Search size={19} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search student, USN, email or event..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-sm outline-none placeholder:text-slate-400"
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-500"
        >
          <option value="All">All Statuses</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Pending">Pending</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Registrations Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="font-bold text-slate-900">
              Student Registrations
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {filteredRegistrations.length} registrations found
            </p>
          </div>
          <Users size={21} className="text-slate-400" />
        </div>

        {filteredRegistrations.length === 0 ? (
          <div className="p-12 text-center">
            <ClipboardList
              size={35}
              className="mx-auto text-slate-300"
            />
            <p className="mt-3 font-semibold text-slate-700">
              No registrations found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Student</th>
                  <th className="px-6 py-4 font-semibold">Event</th>
                  <th className="px-6 py-4 font-semibold">Event Date</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredRegistrations.map((registration) => (
                  <tr
                    key={registration.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">
                        {registration.student}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {registration.usn}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-slate-700">
                        {registration.event}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {new Date(
                        registration.date + 'T00:00:00'
                      ).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                          registration.status
                        )}`}
                      >
                        {registration.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            setSelectedRegistration(registration)
                          }
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-violet-50 hover:text-violet-600"
                          title="View details"
                        >
                          <Eye size={16} />
                        </button>

                        <select
                          value={registration.status}
                          onChange={(e) =>
                            updateStatus(
                              registration.id,
                              e.target.value
                            )
                          }
                          className="max-w-32 rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs outline-none focus:border-violet-500"
                        >
                          <option value="Confirmed">Confirmed</option>
                          <option value="Pending">Pending</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Registration Details Modal */}
      {selectedRegistration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                Registration Details
              </h2>
              <button
                onClick={() => setSelectedRegistration(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <p className="text-xs text-slate-400">Student Name</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {selectedRegistration.student}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Email</p>
                <p className="mt-1 text-sm text-slate-700">
                  {selectedRegistration.email}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">USN</p>
                <p className="mt-1 text-sm text-slate-700">
                  {selectedRegistration.usn}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Event</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {selectedRegistration.event}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Event Date</p>
                <p className="mt-1 flex items-center gap-2 text-sm text-slate-700">
                  <CalendarDays size={16} />
                  {selectedRegistration.date}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Registration Status</p>
                <span
                  className={`mt-2 inline-block rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                    selectedRegistration.status
                  )}`}
                >
                  {selectedRegistration.status}
                </span>
              </div>
            </div>

            <button
              onClick={() => setSelectedRegistration(null)}
              className="mt-7 w-full rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Registrations