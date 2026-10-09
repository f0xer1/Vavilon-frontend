import {
  IconBooks,
  IconCalendarEvent,
  IconChartBar,
  IconSun,
  IconUserCircle,
} from '@tabler/icons-react';
import { NavLink } from 'react-router';
import { useMessages } from '../../i18n/context';
import classes from './TabBar.module.css';

const TABS = [
  { to: '/', key: 'today', icon: IconSun, end: true },
  { to: '/library', key: 'library', icon: IconBooks, end: false },
  { to: '/progress', key: 'progress', icon: IconChartBar, end: false },
  { to: '/schedule', key: 'schedule', icon: IconCalendarEvent, end: false },
  { to: '/profile', key: 'profile', icon: IconUserCircle, end: false },
] as const;

export function TabBar() {
  const t = useMessages();
  return (
    <nav className={classes.tabBar}>
      {TABS.map(({ to, key, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={classes.tab}>
          <Icon size={24} stroke={1.6} />
          {t.app.tabs[key]}
        </NavLink>
      ))}
    </nav>
  );
}
