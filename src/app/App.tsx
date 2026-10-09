import { MantineProvider } from '@mantine/core';
import { ModalsProvider } from '@mantine/modals';
import { Notifications } from '@mantine/notifications';
import { useEffect } from 'react';
import { RouterProvider } from 'react-router/dom';
import { useMessages } from '../i18n/context';
import { router } from './router';
import { theme } from './theme';
import { UiLanguageProvider } from './UiLanguageProvider';

function usePersistentStorage() {
  useEffect(() => {
    void navigator.storage?.persist?.();
  }, []);
}

function LocalizedApp() {
  const t = useMessages();
  return (
    <ModalsProvider labels={{ confirm: t.common.actions.yes, cancel: t.common.actions.cancel }}>
      <Notifications position="top-center" autoClose={2500} />
      <RouterProvider router={router} />
    </ModalsProvider>
  );
}

export function App() {
  usePersistentStorage();
  return (
    <MantineProvider theme={theme} defaultColorScheme="auto">
      <UiLanguageProvider>
        <LocalizedApp />
      </UiLanguageProvider>
    </MantineProvider>
  );
}
