import { IconBooks, IconCalendarEvent, IconSun, IconUserCircle } from '@tabler/icons-react';
import { NavLink } from 'react-router';
import classes from './TabBar.module.css';

const TABS = [
  { to: '/', label: 'Today', icon: IconSun, end: true },
  { to: '/library', label: 'Library', icon: IconBooks, end: false },
  { to: '/schedule', label: 'Schedule', icon: IconCalendarEvent, end: false },
  { to: '/profile', label: 'Profile', icon: IconUserCircle, end: false },
];

export function TabBar() {
  return (
    <nav className={classes.tabBar}>
      {TABS.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={classes.tab}>
          <Icon size={24} stroke={1.6} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
