import { useState } from 'react'
import { Search, CalendarDays, MapPin, Users, ArrowRight } from 'lucide-react'
import Card from '../../components/common/card'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/button'

const mockEvents = [
  {
    id: 1,
    title: 'Tech Innovation Summit',
    category: 'Technology',
    date: '18 Dec 2026',
    venue: 'Main Auditorium',
    seats: 45,
    description: 'Explore emerging technologies and connect with innovators.',
  },
  {
    id: 2,
    title: 'Design Thinking Workshop',
    category: 'Workshop',
    date: '21 Dec 2026',
    venue: 'Seminar Hall',
    seats: 20,
    description: 'Learn creative problem-solving through practical activities.',
  },
  {
    id: 3,
    title: 'Annual Cultural Fest',
    category: 'Cultural',
    date: '26 Dec 2026',
    venue: 'College Ground',
    seats: 120,
    description: 'Celebrate creativity, music, dance and campus culture.',
  },
  {
    id: 4,
    title: 'AI and Machine Learning',
    category: 'Technology',
    date: '29 Dec 2026',
    venue: 'Computer Science Block',
    seats: 35,
    description: 'Discover practical applications of artificial intelligence.',
  },
  {
    id: 5,
    title: 'Photography Competition',
    category: 'Competition',
    date: '03 Jan 2027',
    venue: 'Open Air Theatre',
    seats: 50,
    description: 'Showcase your perspective through the art of photography.',
  },
  {
    id: 6,
    title: 'Entrepreneurship Bootcamp',
    category: 'Workshop',
    date: '08 Jan 2027',
    venue: 'Innovation Centre',
    seats: 25,
    description: 'Turn your ideas into actionable business concepts.',
  },
]

const categories = [
  'All',
  'Technology',
  'Workshop',
  'Cultural',
  'Competition',
]

function Events() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [registered, setRegistered] = useState([])

  const filteredEvents = mockEvents.filter((event) => {
    const matchesSearch = event.title.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = category === 'All' || event.category === category

    return matchesSearch && matchesCategory
  })

  const handleRegister = (id) => {
    setRegistered((prev) => [...prev, id])
  }

  return (
    <div className="space-y-8">

      <div>
        <Badge variant="info">Discover</Badge>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">
          Explore Campus Events
        </h1>
        <p className="mt-2 text-slate-500">
          Find events that interest you and reserve your spot.
        </p>
      </div>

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
          {categories.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Showing <span className="font-semibold text-slate-900">{filteredEvents.length}</span> events
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

        {filteredEvents.map((event) => {
          const isRegistered = registered.includes(event.id)

          return (
            <Card key={event.id} className="flex flex-col transition hover:-translate-y-1 hover:shadow-md">

              <div className="mb-5 flex items-center justify-between">
                <Badge variant="info">{event.category}</Badge>
                <CalendarDays size={20} className="text-violet-500" />
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                {event.title}
              </h2>

              <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">
                {event.description}
              </p>

              <div className="mt-5 space-y-3 border-t border-slate-100 pt-5 text-sm text-slate-500">

                <div className="flex items-center gap-3">
                  <CalendarDays size={17} />
                  {event.date}
                </div>

                <div className="flex items-center gap-3">
                  <MapPin size={17} />
                  {event.venue}
                </div>

                <div className="flex items-center gap-3">
                  <Users size={17} />
                  {event.seats} seats available
                </div>

              </div>

              <div className="mt-6">
                <Button
                  className="w-full"
                  variant={isRegistered ? 'secondary' : 'primary'}
                  disabled={isRegistered}
                  onClick={() => handleRegister(event.id)}
                >
                  {isRegistered ? 'Registered' : 'Register Now'}
                  {!isRegistered && <ArrowRight size={16} className="ml-2 inline" />}
                </Button>
              </div>

            </Card>
          )
        })}

      </div>

      {filteredEvents.length === 0 && (
        <Card className="py-12 text-center">
          <Search size={32} className="mx-auto text-slate-300" />
          <h3 className="mt-4 font-semibold text-slate-800">No events found</h3>
          <p className="mt-2 text-sm text-slate-500">
            Try changing your search or category.
          </p>
        </Card>
      )}

    </div>
  )
}

export default Events