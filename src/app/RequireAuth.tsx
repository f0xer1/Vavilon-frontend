import { useEffect } from 'react';
import { Navigate, Outlet } from 'react-router';
import { useMeta } from '../db/hooks';
import { startAutoSync } from '../sync/autoSync';

function AutoSync() {
  useEffect(() => startAutoSync(), []);
  return null;
}

export function RequireAuth() {
  const auth = useMeta('auth');
  if (auth.loading) return null;
  if (!auth.value) return <Navigate to="/login" replace />;
  return (
    <>
      <AutoSync />
      <Outlet />
    </>
  );
}
