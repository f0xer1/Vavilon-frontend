import { createBrowserRouter, Navigate } from 'react-router';
import { BlockScreen } from '../screens/block/BlockScreen';
import { BookScreen } from '../screens/books/BookScreen';
import { CourseScreen } from '../screens/course/CourseScreen';
import { ImportScreen } from '../screens/import/ImportScreen';
import { ItemEditorScreen } from '../screens/item-editor/ItemEditorScreen';
import { LibraryScreen } from '../screens/library/LibraryScreen';
import { LoginScreen } from '../screens/login/LoginScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { ProgressScreen } from '../screens/progress/ProgressScreen';
import { ReaderScreen } from '../screens/reader/ReaderScreen';
import { ScheduleScreen } from '../screens/schedule/ScheduleScreen';
import { SessionScreen } from '../screens/session/SessionScreen';
import { TodayScreen } from '../screens/today/TodayScreen';
import { AppLayout } from './layout/AppLayout';
import { RequireAuth } from './RequireAuth';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginScreen /> },
  {
    element: <RequireAuth />,
    children: [
      { path: '/session', element: <SessionScreen /> },
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <TodayScreen /> },
          { path: 'library', element: <LibraryScreen tab="courses" /> },
          { path: 'library/books', element: <LibraryScreen tab="books" /> },
          { path: 'library/books/:bookId', element: <BookScreen /> },
          { path: 'library/books/:bookId/:chapterId', element: <ReaderScreen /> },
          { path: 'library/courses/:courseId', element: <CourseScreen /> },
          { path: 'library/blocks/:blockId', element: <BlockScreen /> },
          { path: 'library/blocks/:blockId/items/new', element: <ItemEditorScreen /> },
          { path: 'library/blocks/:blockId/items/:itemId', element: <ItemEditorScreen /> },
          { path: 'library/blocks/:blockId/import', element: <ImportScreen /> },
          { path: 'progress', element: <ProgressScreen /> },
          { path: 'schedule', element: <ScheduleScreen /> },
          { path: 'profile', element: <ProfileScreen /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
