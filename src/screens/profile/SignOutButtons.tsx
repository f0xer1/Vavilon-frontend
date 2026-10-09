import { Button, Stack } from '@mantine/core';
import { IconLogout } from '@tabler/icons-react';
import { useMessages } from '../../i18n/context';
import { signOut } from './signOut';

export function SignOutButtons() {
  const t = useMessages();
  return (
    <Stack gap="xs">
      <Button
        variant="light"
        color="red"
        leftSection={<IconLogout size={18} />}
        onClick={() => void signOut(t, false)}
      >
        {t.profile.signOut.signOut}
      </Button>
      <Button variant="subtle" color="red" onClick={() => void signOut(t, true)}>
        {t.profile.signOut.everywhere}
      </Button>
    </Stack>
  );
}
