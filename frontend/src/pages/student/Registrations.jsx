import { useState } from 'react'
import { CalendarDays, MapPin, Ticket, XCircle } from 'lucide-react'

import Card from '../../components/common/card'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/button'

const initialRegistrations = [
  {
    id: 1,
    event: 'Tech Innovation Summit',
    category: 'Technology',
    date: '18 December 2026',
    venue: 'Main Auditorium',
    status: 'Confirmed',
    registrationId: 'EVT-2026-001',
  },
  {
    id: 2,
    event: 'Annual Cultural Fest',
    category: 'Cultural',
    date: '26 December 2026',
    venue: 'College Ground',
    status: 'Confirmed',
    registrationId: 'EVT-2026-002',
  },
  {
    id: 3,
    event: 'Design Thinking Workshop',
    category: 'Workshop',
    date: '21 December 2026',
    venue: 'Seminar Hall',
    status: 'Cancelled',
    registrationId: 'EVT-2026-003',
  },
]

function Registrations() {
  const [registrations, setRegistrations] = useState(initialRegistrations)

  const handleCancel = (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this registration?'
    )

    if (!confirmed) return

    setRegistrations((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'Cancelled' } : item
      )
    )
  }

  const activeCount = registrations.filter(
    (item) => item.status === 'Confirmed'
  ).length

  return (
    <div className="space-y-8">

      <div>
        <Badge variant="info">Your Activity</Badge>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">
          My Registrations
        </h1>
        <p className="mt-2 text-slate-500">
          Keep track of the events you've signed up for.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <Card>
          <p className="text-sm text-slate-500">Total Registrations</p>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {registrations.length}
          </h2>
        </Card>

        <Card>
          <p className="text-sm text-slate-500">Active Registrations</p>
          <h2 className="mt-3 text-3xl font-bold text-emerald-600">
            {activeCount}
          </h2>
        </Card>

        <Card>
          <p className="text-sm text-slate-500">Cancelled</p>
          <h2 className="mt-3 text-3xl font-bold text-red-500">
            {registrations.length - activeCount}
          </h2>
        </Card>
      </div>

      <div>
        <h2 className="mb-5 text-xl font-bold text-slate-900">
          Registration History
        </h2>

        <div className="space-y-4">
          {registrations.map((item) => (
            <Card key={item.id}>
              <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">

                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-lg font-bold text-slate-900">
                      {item.event}
                    </h3>

                    <Badge variant={item.status === 'Confirmed' ? 'success' : 'danger'}>
                      {item.status}
                    </Badge>
                  </div>

                  <p className="mt-2 text-sm text-slate-400">
                    {item.registrationId}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                    <span className="flex items-center gap-2">
                      <CalendarDays size={16} />
                      {item.date}
                    </span>

                    <span className="flex items-center gap-2">
                      <MapPin size={16} />
                      {item.venue}
                    </span>

                    <span className="flex items-center gap-2">
                      <Ticket size={16} />
                      {item.category}
                    </span>
                  </div>
                </div>

                {item.status === 'Confirmed' && (
                  <Button
                    variant="outline"
                    className="text-red-600 hover:bg-red-50"
                    onClick={() => handleCancel(item.id)}
                  >
                    <XCircle size={16} className="mr-2 inline" />
                    Cancel Registration
                  </Button>
                )}

              </div>
            </Card>
          ))}

          {registrations.length === 0 && (
            <Card className="py-12 text-center">
              <Ticket size={32} className="mx-auto text-slate-300" />
              <h3 className="mt-4 font-semibold">No registrations yet</h3>
              <p className="mt-2 text-sm text-slate-500">
                Explore campus events and register for one!
              </p>
            </Card>
          )}
        </div>
      </div>

    </div>
  )
}

export default Registrations