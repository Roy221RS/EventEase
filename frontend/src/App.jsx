
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

// Authentication
import Login from './pages/auth/Login.jsx'

// Layouts
import StudentLayout from './layouts/studentlayout.jsx'
import AdminLayout from './layouts/adminlayout.jsx'

// Student Pages
import Dashboard from './pages/student/Dashboard.jsx'
import Events from './pages/student/Events.jsx'
import Registrations from './pages/student/Registrations.jsx'
import Feedback from './pages/student/Feedback.jsx'
import Categories from './pages/admin/Categories.jsx'
// Admin Pages
import AdminDashboard from './pages/admin/Dashboard.jsx'
import AdminEvents from './pages/admin/Events.jsx'
import Venues from './pages/admin/Venues.jsx'
import AdminRegistrations from './pages/admin/Registration.jsx'
import Attendance from './pages/admin/Attendance.jsx'
import Reports from './pages/admin/Reports.jsx'

// Temporary Admin Pages
function ComingSoon({ title }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
      <h1 className="text-2xl font-bold text-slate-900">
        {title}
      </h1>

      <p className="mt-2 text-slate-500">
        This section is under development.
      </p>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Default Route */}
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        {/* Login */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* Student Portal */}
        <Route path="/student" element={<StudentLayout />}>

          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          <Route
            path="dashboard"
            element={<Dashboard />}
          />

          <Route
            path="events"
            element={<Events />}
          />

          <Route
            path="registrations"
            element={<Registrations />}
          />

          <Route
            path="feedback"
            element={<Feedback />}
          />

        </Route>

        {/* Admin Portal */}
        <Route path="/admin" element={<AdminLayout />}>

          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          <Route
            path="dashboard"
            element={<AdminDashboard />}
          />

          <Route path="events" element={<AdminEvents />} />

          <Route path="categories" element={<Categories />} />

          <Route path="venues" element={<Venues />} />

         
          <Route path="registrations" element={<AdminRegistrations />} />

         <Route path="attendance" element={<Attendance />} />

         <Route path="reports" element={<Reports />} />

        </Route>

        {/* Invalid Routes */}
        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />

      </Routes>
    </BrowserRouter>
  )
}

export default App
