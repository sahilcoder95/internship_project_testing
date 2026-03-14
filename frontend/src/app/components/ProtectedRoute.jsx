import { Navigate } from "react-router-dom";
import { useMockBackend } from "@/app/context/MockBackendContext";

const ProtectedRoute = ({ children, roles }) => {
  const { isAuthenticated, user } = useMockBackend();

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  if (roles && !roles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;