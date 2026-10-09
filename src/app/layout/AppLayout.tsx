import { Outlet } from 'react-router';
import { SyncBanner } from '../../components/banners/SyncBanner';
import { UpdateBanner } from '../../components/banners/UpdateBanner';
import classes from './AppLayout.module.css';
import { TabBar } from './TabBar';

export function AppLayout() {
  return (
    <>
      <UpdateBanner />
      <SyncBanner />
      <main className={classes.main}>
        <Outlet />
      </main>
      <TabBar />
    </>
  );
}
