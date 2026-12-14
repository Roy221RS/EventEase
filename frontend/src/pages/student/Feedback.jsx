import { useEffect, useState } from 'react'
import { Star, Send, CheckCircle2 } from 'lucide-react'
import Card from '../../components/common/card'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/button'
import api from '../../api/client.js'
import { formatDateTime, getMessage } from '../../utils/formatters.js'

function Feedback() {
  const [registrations, setRegistrations] = useState([])
  const [registrationId, setRegistrationId] = useState('')
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const res = await api.get('/student/registrations')
        const eligible = (res.data?.data || []).filter(
          (item) => item.registration_status === 'confirmed' && item.attendance_status === 'present' && !item.feedback_id,
        )
        if (mounted) {
          setRegistrations(eligible)
          if (eligible.length > 0) setRegistrationId(String(eligible[0].registration_id))
        }
      } catch (err) {
        if (mounted) setError(getMessage(err, 'Unable to load eligible registrations.'))
      }
    })()
    return () => { mounted = false }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitted(false)

    if (!registrationId || !rating || !comment.trim()) {
      setError('Please complete all fields.')
      return
    }

    try {
      setLoading(true)
      const res = await api.post(`/student/registrations/${registrationId}/feedback`, {
        rating: Number(rating),
        comments: comment.trim(),
      })
      setSubmitted(true)
      setRegistrations((prev) => prev.filter((item) => item.registration_id !== Number(registrationId)))
      setRegistrationId(registrations.find((item) => item.registration_id !== Number(registrationId))?.registration_id || '')
      setRating(0)
      setComment('')
      void res
    } catch (err) {
      setError(getMessage(err, 'Unable to submit feedback.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <Badge variant="info">Your Voice Matters</Badge>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">Share Your Feedback</h1>
        <p className="mt-2 text-slate-500">Help us make future campus events even better.</p>
      </div>

      {submitted && (
        <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-emerald-700">
          <CheckCircle2 size={22} /> Feedback submitted successfully!
        </div>
      )}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <Card>
        <form onSubmit={handleSubmit} className="space-y-7">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Eligible Event</label>
            <select
              value={registrationId}
              onChange={(e) => setRegistrationId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
            >
              <option value="">Choose an event</option>
              {registrations.map((item) => (
                <option key={item.registration_id} value={item.registration_id}>
                  {item.event_title} — {formatDateTime(item.starts_at)}
                </option>
              ))}
            </select>
            {registrations.length === 0 && (
              <p className="mt-2 text-xs text-slate-400">No eligible events yet. Feedback is available after attendance is marked present.</p>
            )}
          </div>

          <div>
            <label className="mb-3 block text-sm font-semibold text-slate-700">Rate Your Experience</label>
            <div className="flex gap-3">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  className={`transition ${rating >= value ? 'text-amber-400' : 'text-slate-200'}`}
                >
                  <Star size={32} fill="currentColor" />
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-400">{rating ? `${rating} out of 5 stars` : 'Select your rating'}</p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Your Comments</label>
            <textarea
              rows="5"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell us what you liked or what could be improved..."
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
            />
          </div>

          <Button type="submit" className="flex items-center gap-2" disabled={loading}>
            <Send size={16} /> {loading ? 'Submitting...' : 'Submit Feedback'}
          </Button>
        </form>
      </Card>
    </div>
  )
}

export default Feedback
