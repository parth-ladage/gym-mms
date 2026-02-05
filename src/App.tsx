import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";

// Import your pages (We are using the placeholders for now)
import { Home, Unauthorized } from "./pages/Placeholders";

// We will build these real pages in the next steps
import Login from './pages/Login'; 
import Onboarding from './pages/Onboarding';
import MemberDashboard from "./pages/MemberDashboard"; 
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* --- PUBLIC ROUTES --- */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* --- AUTHENTICATED ROUTES (The Gatekeeper) --- */}
        {/* 1. Generic Protection: Any logged-in user can access */}
        <Route element={<ProtectedRoute />}>
          <Route path="/onboarding" element={<Onboarding />} />
        </Route>

        {/* 2. Member Only Area */}
        <Route element={<ProtectedRoute allowedRoles={['member']} />}>
          <Route path="/member" element={<MemberDashboard />} />
          {/* Add more member routes here: /member/schedule, /member/profile */}
        </Route>

        {/* 3. Admin Only Area */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin" element={<AdminDashboard />} />
          {/* Add more admin routes here: /admin/users, /admin/billing */}
        </Route>

        {/* Catch-all: Redirect unknown URLs to Home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;