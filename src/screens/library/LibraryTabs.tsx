import { Tabs } from '@mantine/core';
import { useNavigate } from 'react-router';
import { useMessages } from '../../i18n/context';

export type LibraryTab = 'courses' | 'books';

const TAB_PATHS: Record<LibraryTab, string> = {
  courses: '/library',
  books: '/library/books',
};

const isLibraryTab = (value: string | null): value is LibraryTab =>
  value === 'courses' || value === 'books';

export function LibraryTabs({ tab }: { tab: LibraryTab }) {
  const t = useMessages();
  const navigate = useNavigate();
  return (
    <Tabs
      value={tab}
      onChange={(value) => {
        if (isLibraryTab(value)) navigate(TAB_PATHS[value], { replace: true });
      }}
    >
      <Tabs.List grow>
        <Tabs.Tab value="courses">{t.library.tabs.courses}</Tabs.Tab>
        <Tabs.Tab value="books">{t.library.tabs.books}</Tabs.Tab>
      </Tabs.List>
    </Tabs>
  );
}
