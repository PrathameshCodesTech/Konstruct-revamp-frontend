import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import { AppLayout } from './components/layout/AppLayout'
import Hero from './pages/Hero'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ProjectTree from './pages/nodes/ProjectTree'
import TowersPage from './pages/towers'
import FloorsPage from './pages/floors'
import ZonesPage from './pages/zones'
import UnitsPage from './pages/units'
import RoomsPage from './pages/rooms'
import ChecklistsPage from './pages/checklists'
import WorkflowsPage from './pages/workflows'
import RolesPage from './pages/roles'
import MembershipsPage from './pages/memberships'
import UsersPage from './pages/users'
import StageMappingsPage from './pages/stage-mappings'

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Hero />} />
        <Route path="/login" element={<Login />} />

        {/* Protected routes — all share AppLayout */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="nodes"       element={<ProjectTree />} />
          <Route path="towers"      element={<TowersPage />} />
          <Route path="floors"      element={<FloorsPage />} />
          <Route path="zones"       element={<ZonesPage />} />
          <Route path="units"       element={<UnitsPage />} />
          <Route path="rooms"       element={<RoomsPage />} />
          <Route path="checklists"  element={<ChecklistsPage />} />
          <Route path="workflows"   element={<WorkflowsPage />} />
          <Route path="roles"          element={<RolesPage />} />
          <Route path="memberships"    element={<MembershipsPage />} />
          <Route path="users"          element={<UsersPage />} />
          <Route path="stage-mappings" element={<StageMappingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
