import { Button, Stack } from '@mantine/core';
import { IconLogout } from '@tabler/icons-react';
import { signOut } from './signOut';

export function SignOutButtons() {
  return (
    <Stack gap="xs">
      <Button
        variant="light"
        color="red"
        leftSection={<IconLogout size={18} />}
        onClick={() => void signOut(false)}
      >
        Sign out
      </Button>
      <Button variant="subtle" color="red" onClick={() => void signOut(true)}>
        Sign out everywhere
      </Button>
    </Stack>
  );
}
