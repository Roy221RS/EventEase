import { useState } from 'react'
import {
  Search,
  Users,
  CheckCircle,
  XCircle,
  ClipboardCheck,
  CalendarDays,
} from 'lucide-react'

const initialStudents = [
  { id: 1, name: 'Aarav Sharma', usn: '1BM23CS001', event: 'TechFest 2026', status: 'Present' },
  { id: 2, name: 'Priya Reddy', usn: '1BM23CS015', event: 'TechFest 2026', status: 'Absent' },
  { id: 3, name: 'Rahul Kumar', usn: '1BM23CS032', event: 'TechFest 2026', status: 'Present' },
  { id: 4, name: 'Sneha Nair', usn: '1BM23CS048', event: 'TechFest 2026', status: 'Absent' },
  { id: 5, name: 'Karan Mehta', usn: '1BM23CS061', event: 'Hackathon 2026', status: 'Present' },
  { id: 6, name: 'Ananya Rao', usn: '1BM23CS074', event: 'Hackathon 2026', status: 'Present' },
  { id: 7, name: 'Ishita Gupta', usn: '1BM23CS089', event: 'Hackathon 2026', status: 'Absent' },
  { id: 8, name: 'Aditya Verma', usn: '1BM23CS095', event: 'Cultural Night', status: 'Present' },
]

function Attendance() {
  const [students, setStudents] = useState(initialStudents)
  const [selectedEvent, setSelectedEvent] = useState('TechFest 2026')
  const [search, setSearch] = useState('')
  const [saved, setSaved] = useState(false)

  const events = [...new Set(students.map((student) => student.event))]

  const eventStudents = students.filter(
    (student) => student.event === selectedEvent
  )

  const filteredStudents = eventStudents.filter((student) =>
    `${student.name} ${student.usn}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const presentCount = eventStudents.filter(
    (student) => student.status === 'Present'
  ).length

  const absentCount = eventStudents.filter(
    (student) => student.status === 'Absent'
  ).length

  const percentage = eventStudents.length
    ? Math.round((presentCount / eventStudents.length) * 100)
    : 0

  const markAttendance = (id, status) => {
    setStudents((prev) =>
      prev.map((student) =>
        student.id === id ? { ...student, status } : student
      )
    )
    setSaved(false)
  }

  const markAllPresent = () => {
    setStudents((prev) =>
      prev.map((student) =>
        student.event === selectedEvent
          ? { ...student, status: 'Present' }
          : student
      )
    )
    setSaved(false)
  }

  const saveAttendance = () => {
    setSaved(true)
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div>
        <p className="text-sm font-medium text-violet-600">
          Administration / Attendance
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Attendance Management
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Track and manage student attendance for campus events.
        </p>
      </div>

      {/* Event Selection */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-800">
            Select Event
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Choose an event to manage its attendance.
          </p>
        </div>

        <select
          value={selectedEvent}
          onChange={(e) => {
            setSelectedEvent(e.target.value)
            setSearch('')
            setSaved(false)
          }}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
        >
          {events.map((event) => (
            <option key={event} value={event}>
              {event}
            </option>
          ))}
        </select>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Students</p>
            <Users size={21} className="text-violet-600" />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {eventStudents.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Present</p>
            <CheckCircle size={21} className="text-emerald-600" />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {presentCount}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Absent</p>
            <XCircle size={21} className="text-red-600" />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {absentCount}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Attendance Rate</p>
            <ClipboardCheck size={21} className="text-blue-600" />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {percentage}%
          </h2>
        </div>
      </div>

      {/* Attendance Progress */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-900">
              Attendance Overview
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {selectedEvent}
            </p>
          </div>
          <span className="text-xl font-bold text-violet-600">
            {percentage}%
          </span>
        </div>

        <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-violet-600 transition-all"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="mt-3 flex justify-between text-xs text-slate-500">
          <span>{presentCount} students present</span>
          <span>{eventStudents.length} total students</span>
        </div>
      </div>

      {/* Student List */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-slate-900">
              Student Attendance
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Mark students as present or absent.
            </p>
          </div>

          <button
            onClick={markAllPresent}
            className="rounded-xl border border-violet-200 px-4 py-2.5 text-sm font-semibold text-violet-700 transition hover:bg-violet-50"
          >
            Mark All Present
          </button>
        </div>

        <div className="border-b border-slate-100 p-4">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3">
            <Search size={18} className="text-slate-400" />
            <input
              type="text"
              placeholder="Search student name or USN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-sm outline-none"
            />
          </div>
        </div>

        {filteredStudents.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No students found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">USN</th>
                  <th className="px-6 py-4">Attendance Status</th>
                  <th className="px-6 py-4">Mark Attendance</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      {student.name}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-500">
                      {student.usn}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          student.status === 'Present'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {student.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() =>
                            markAttendance(student.id, 'Present')
                          }
                          className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                            student.status === 'Present'
                              ? 'bg-emerald-600 text-white'
                              : 'border border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                          }`}
                        >
                          Present
                        </button>

                        <button
                          onClick={() =>
                            markAttendance(student.id, 'Absent')
                          }
                          className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                            student.status === 'Absent'
                              ? 'bg-red-600 text-white'
                              : 'border border-red-200 text-red-700 hover:bg-red-50'
                          }`}
                        >
                          Absent
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 p-5 sm:flex-row">
          <p className="text-xs text-slate-500">
            <CalendarDays size={14} className="mr-1 inline" />
            {selectedEvent} · {eventStudents.length} students
          </p>

          <button
            onClick={saveAttendance}
            className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
          >
            Save Attendance
          </button>
        </div>

        {saved && (
          <div className="border-t border-emerald-100 bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-700">
            Attendance saved successfully in this demo session!
          </div>
        )}
      </div>
    </div>
  )
}

export default Attendance