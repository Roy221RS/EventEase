import { useState } from 'react'
import {
  CalendarDays,
  Users,
  Ticket,
  TrendingUp,
  Download,
  CheckCircle,
  Clock,
  XCircle,
} from 'lucide-react'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'

const reportData = {
  'Last 3 Months': [
    { month: 'Oct', registrations: 70 },
    { month: 'Nov', registrations: 95 },
    { month: 'Dec', registrations: 115 },
  ],

  'Last 6 Months': [
    { month: 'Jul', registrations: 35 },
    { month: 'Aug', registrations: 45 },
    { month: 'Sep', registrations: 60 },
    { month: 'Oct', registrations: 70 },
    { month: 'Nov', registrations: 95 },
    { month: 'Dec', registrations: 115 },
  ],

  'This Year': [
    { month: 'Jan', registrations: 15 },
    { month: 'Feb', registrations: 20 },
    { month: 'Mar', registrations: 25 },
    { month: 'Apr', registrations: 30 },
    { month: 'May', registrations: 35 },
    { month: 'Jun', registrations: 40 },
    { month: 'Jul', registrations: 35 },
    { month: 'Aug', registrations: 45 },
    { month: 'Sep', registrations: 60 },
    { month: 'Oct', registrations: 70 },
    { month: 'Nov', registrations: 95 },
    { month: 'Dec', registrations: 115 },
  ],

  'All Time': [
    { month: 'Jul', registrations: 35 },
    { month: 'Aug', registrations: 45 },
    { month: 'Sep', registrations: 60 },
    { month: 'Oct', registrations: 70 },
    { month: 'Nov', registrations: 95 },
    { month: 'Dec', registrations: 115 },
  ],
}

const eventData = [
  { name: 'TechFest', registrations: 130 },
  { name: 'Hackathon', registrations: 110 },
  { name: 'Cultural Night', registrations: 100 },
  { name: 'Workshop', registrations: 80 },
]

const COLORS = ['#7c3aed', '#f59e0b', '#ef4444']

function Reports() {
  const [period, setPeriod] = useState('Last 6 Months')

  const monthlyData = reportData[period]

  const totalRegistrations = monthlyData.reduce(
    (sum, item) => sum + item.registrations,
    0
  )

  const totalEvents = 24
  const totalStudents = 850
  const attendanceRate = 82

  const confirmed = Math.round(totalRegistrations * 0.68)
  const pending = Math.round(totalRegistrations * 0.2)
  const cancelled = totalRegistrations - confirmed - pending

  const statusData = [
    { name: 'Confirmed', value: confirmed },
    { name: 'Pending', value: pending },
    { name: 'Cancelled', value: cancelled },
  ]

  const handleExport = () => {
    const csvRows = [
      ['Event', 'Registrations'],
      ...eventData.map((event) => [
        event.name,
        event.registrations,
      ]),
    ]

    const csvContent = csvRows
      .map((row) => row.join(','))
      .join('\n')

    const blob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'eventease-report.csv'

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-7">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-violet-600">
            Administration / Reports
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Reports & Analytics
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Track event performance and registration trends.
          </p>
        </div>

        <button
          onClick={handleExport}
          className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
        >
          <Download size={18} />
          Export Report
        </button>
      </div>

      {/* Period Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
            <CalendarDays size={20} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Report Overview
            </h2>

            <p className="text-xs text-slate-500">
              View platform performance statistics.
            </p>
          </div>
        </div>

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
        >
          <option>Last 3 Months</option>
          <option>Last 6 Months</option>
          <option>This Year</option>
          <option>All Time</option>
        </select>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Total Registrations
            </p>
            <Ticket size={21} className="text-violet-600" />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {totalRegistrations}
          </h2>

          <p className="mt-2 flex items-center gap-1 text-xs text-emerald-600">
            <TrendingUp size={14} />
            {period}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Events</p>
            <CalendarDays size={21} className="text-blue-600" />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {totalEvents}
          </h2>

          <p className="mt-2 text-xs text-slate-500">
            Events organised
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Registered Students
            </p>
            <Users size={21} className="text-emerald-600" />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {totalStudents}
          </h2>

          <p className="mt-2 text-xs text-slate-500">
            Active platform users
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Attendance Rate
            </p>
            <CheckCircle size={21} className="text-amber-600" />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {attendanceRate}%
          </h2>

          <p className="mt-2 text-xs text-slate-500">
            Average event attendance
          </p>
        </div>

      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Registration Trends */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
          <div className="mb-6">
            <h2 className="font-bold text-slate-900">
              Registration Trends
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Monthly registration activity
            </p>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                />

                <Tooltip
                  cursor={{ fill: '#f5f3ff' }}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                  }}
                />

                <Bar
                  dataKey="registrations"
                  name="Registrations"
                  fill="#7c3aed"
                  radius={[6, 6, 0, 0]}
                  barSize={35}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Registration Status */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-4">
            <h2 className="font-bold text-slate-900">
              Registration Status
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Registration distribution
            </p>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                  nameKey="name"
                >
                  {statusData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index]}
                    />
                  ))}
                </Pie>

                <Tooltip />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  iconSize={8}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Event Performance */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-6">
          <h2 className="font-bold text-slate-900">
            Event Performance
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Registration comparison across popular events.
          </p>
        </div>

        <div className="space-y-5">
          {eventData.map((event) => {
            const percentage = Math.round(
              (event.registrations / 130) * 100
            )

            return (
              <div key={event.name}>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">
                    {event.name}
                  </span>

                  <span className="text-sm font-semibold text-slate-900">
                    {event.registrations} registrations
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-violet-600 transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Registration Summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="font-bold text-slate-900">
          Registration Summary
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Registration breakdown for {period.toLowerCase()}.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <CheckCircle size={21} />
            </div>

            <div>
              <p className="text-xs text-slate-500">Confirmed</p>
              <p className="text-xl font-bold text-slate-900">
                {confirmed}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <Clock size={21} />
            </div>

            <div>
              <p className="text-xs text-slate-500">Pending</p>
              <p className="text-xl font-bold text-slate-900">
                {pending}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <XCircle size={21} />
            </div>

            <div>
              <p className="text-xs text-slate-500">Cancelled</p>
              <p className="text-xl font-bold text-slate-900">
                {cancelled}
              </p>
            </div>
          </div>

        </div>
      </div>

    </div>
  )
}

export default Reports