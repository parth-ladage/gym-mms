import { Navigate, useLocation, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
// You probably don't need UserProfile here anymore if you just use string
// import type { UserProfile } from "../types"; 

interface ProtectedRouteProps {
  // ERROR WAS HERE: Changed from UserProfile[] to string[]
  allowedRoles?: string[]; 
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { user, userProfile, loading } = useAuth();
  const location = useLocation();

  // 1. Loading Auth
  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-white">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-yellow-500 border-t-transparent"></div>
      </div>
    );
  }

  // 2. Not Logged In -> Go to Login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 3. Logged In, but No Profile Found -> Send to Onboarding
  if (!userProfile) {
    if (location.pathname === "/onboarding") {
      return <Outlet />;
    }
    return <Navigate to="/onboarding" replace />;
  }

  // 4. Onboarding Checks
  if (!userProfile.onboardingComplete && location.pathname !== "/onboarding") {
    return <Navigate to="/onboarding" replace />;
  }
  if (userProfile.onboardingComplete && location.pathname === "/onboarding") {
    return <Navigate to={userProfile.role === 'admin' ? '/admin' : '/member'} replace />;
  }

  // 5. Role Check
  // NOW THIS WORKS: allowedRoles is string[], and userProfile.role is string
  if (allowedRoles && !allowedRoles.includes(userProfile.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // 6. Access Granted
  return <Outlet />;
}