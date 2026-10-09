import { Button, Group } from '@mantine/core';
import { IconLogout } from '@tabler/icons-react';
import { signOut } from './signOut';

export function SignOutButtons() {
  return (
    <Group grow>
      <Button
        variant="light"
        color="red"
        leftSection={<IconLogout size={18} />}
        onClick={() => void signOut(false)}
      >
        Вийти
      </Button>
      <Button variant="subtle" color="red" onClick={() => void signOut(true)}>
        Вийти всюди
      </Button>
    </Group>
  );
}
