import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getHomePath } from '../config/personas';

export default function HomeRedirect() {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="font-mono text-[var(--cyan)] animate-pulse">LOADING…</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/demo" replace />;
  }

  return <Navigate to={getHomePath(user?.role)} replace />;
}
