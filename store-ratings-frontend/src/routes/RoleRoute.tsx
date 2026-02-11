import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import type { Role } from "../auth/auth.types";

interface RoleRouteProps {
    roles: Role[];
    children?: React.ReactNode;
}

export function RoleRoute({ roles, children }: RoleRouteProps) {
    const { user, isLoading } = useAuth();
    if (isLoading) return <div>Loading...</div>;
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return roles.includes(user.role) ? (
        children || <Outlet />
    ) : (
        <Navigate to="/unauthorized" replace />
    );
}
