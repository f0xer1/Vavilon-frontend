import { Navigate } from 'react-router';
import { useToday } from '../../db/hooks';
import { isFinished } from '../../lib/session';
import { SessionResult } from './result/SessionResult';
import { SessionPlayer } from './SessionPlayer';
import { useActiveSession } from './useActiveSession';

export function SessionScreen() {
  const today = useToday();
  const active = useActiveSession(today);

  if (active === null) return <Navigate to="/" replace />;
  if (!active) return null;
  if (isFinished(active.session)) return <SessionResult active={active} today={today} />;
  return <SessionPlayer active={active} today={today} />;
}
