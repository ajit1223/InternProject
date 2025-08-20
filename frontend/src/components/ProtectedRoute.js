import { Navigate } from "react-router-dom";
import { useAuth } from "../api/useAuth";

export default function ProtectedRoute({ children, allowedRoles }) {
    const { user } = useAuth();

    // If no user → redirect to login
    if (!user) {
        return <Navigate to="/" replace />;
    }

    // If role is not allowed → redirect to dashboard
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/dashboard" replace />;
    }

    // Otherwise, render the protected page
    return children;
}
