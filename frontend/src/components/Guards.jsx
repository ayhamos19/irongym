import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function Spinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-ink">
      <div className="w-10 h-10 border-4 border-ink-border border-t-primary rounded-full animate-spin" />
    </div>
  );
}

export function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export function RequireAdmin({ children }) {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}

export function RequireOwnerAdmin({ children }) {
  const { user, loading, isOwnerAdmin } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (!isOwnerAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}

export function RedirectIfAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}
