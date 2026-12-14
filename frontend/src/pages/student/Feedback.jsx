import { useState } from 'react'
import { MessageSquare, Star, Send, CheckCircle2 } from 'lucide-react'
import Card from '../../components/common/card'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/button'

const events = [
  'Tech Innovation Summit',
  'Annual Cultural Fest',
  'Design Thinking Workshop',
]

function Feedback() {
  const [event, setEvent] = useState('')
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!event || !rating || !comment.trim()) {
      alert('Please complete all fields.')
      return
    }

    setSubmitted(true)
    setEvent('')
    setRating(0)
    setComment('')
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <Badge variant="info">Your Voice Matters</Badge>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">
          Share Your Feedback
        </h1>
        <p className="mt-2 text-slate-500">
          Help us make future campus events even better.
        </p>
      </div>

      {submitted && (
        <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-emerald-700">
          <CheckCircle2 size={22} />
          Feedback submitted successfully!
        </div>
      )}

      <Card>
        <form onSubmit={handleSubmit} className="space-y-7">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Select Event
            </label>

            <select
              value={event}
              onChange={(e) => setEvent(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
            >
              <option value="">Choose an event</option>
              {events.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-3 block text-sm font-semibold text-slate-700">
              Rate Your Experience
            </label>

            <div className="flex gap-3">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  className={`transition ${
                    rating >= value ? 'text-amber-400' : 'text-slate-200'
                  }`}
                >
                  <Star size={32} fill="currentColor" />
                </button>
              ))}
            </div>

            <p className="mt-2 text-xs text-slate-400">
              {rating ? `${rating} out of 5 stars` : 'Select your rating'}
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Your Comments
            </label>

            <textarea
              rows="5"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell us what you liked or what could be improved..."
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
            />
          </div>

          <Button type="submit" className="flex items-center gap-2">
            <Send size={16} />
            Submit Feedback
          </Button>
        </form>
      </Card>
    </div>
  )
}

export default Feedback