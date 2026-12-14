
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

// Authentication
import Login from './pages/auth/Login.jsx'
import ProtectedRoute from './routes/ProtectedRoute.jsx'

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
        <Route element={<ProtectedRoute allowedRole="student" />}>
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
        </Route>

        {/* Admin Portal */}
        <Route element={<ProtectedRoute allowedRole="admin" />}>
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
