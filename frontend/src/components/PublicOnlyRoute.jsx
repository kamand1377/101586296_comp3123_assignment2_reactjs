import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// /login and /signup: already logged in -> go to /employees
export default function PublicOnlyRoute() {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? <Navigate to="/employees" replace /> : <Outlet />;
}
