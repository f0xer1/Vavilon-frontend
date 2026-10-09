import { MantineProvider } from '@mantine/core';
import { ModalsProvider } from '@mantine/modals';
import { Notifications } from '@mantine/notifications';
import { useEffect } from 'react';
import { RouterProvider } from 'react-router/dom';
import { router } from './router';
import { theme } from './theme';

function usePersistentStorage() {
  useEffect(() => {
    void navigator.storage?.persist?.();
  }, []);
}

export function App() {
  usePersistentStorage();
  return (
    <MantineProvider theme={theme} defaultColorScheme="auto">
      <ModalsProvider labels={{ confirm: 'Так', cancel: 'Скасувати' }}>
        <Notifications position="top-center" autoClose={2500} />
        <RouterProvider router={router} />
      </ModalsProvider>
    </MantineProvider>
  );
}
