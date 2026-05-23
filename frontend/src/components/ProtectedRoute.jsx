import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, role }) => {
  const { userInfo } = useAuth();

  if (!userInfo) return <Navigate to="/login" replace />;
  if (role && userInfo.role !== role) return <Navigate to="/login" replace />;

  return children;
};

export default ProtectedRoute;