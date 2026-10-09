import {
  Alert,
  Box,
  Button,
  Center,
  Image,
  PasswordInput,
  Stack,
  TextInput,
  Title,
} from '@mantine/core';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { clearLocalData } from '../../db/localData';
import { getMeta, setMeta } from '../../db/meta';
import { useMessages } from '../../i18n/context';
import type { Messages } from '../../i18n/messages';
import { ApiError, api } from '../../sync/api';
import { syncNow } from '../../sync/autoSync';

async function signIn(username: string, password: string): Promise<void> {
  const { token, username: signedInAs } = await api.login(username, password);
  const previous = await getMeta('auth');
  if (previous && previous.username !== signedInAs) await clearLocalData();
  await setMeta('auth', { token, username: signedInAs });
  await setMeta('syncState', { status: 'idle', lastSyncAt: null, error: null });
}

function loginErrorMessage(t: Messages, error: unknown): string {
  if (error instanceof ApiError && error.isNetworkError) return t.login.errors.network;
  return t.login.errors.invalidCredentials;
}

export function LoginScreen() {
  const t = useMessages();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await signIn(username.trim(), password);
      void syncNow();
      navigate('/', { replace: true });
    } catch (failure) {
      setError(loginErrorMessage(t, failure));
    } finally {
      setSubmitting(false);
      setPassword('');
    }
  };

  return (
    <Center mih="100dvh" p="md">
      <Box
        component="form"
        w="100%"
        maw={360}
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <Stack>
          <Center>
            <Image src="/logo.svg" w={72} h={72} radius="lg" alt="Vavilon" />
          </Center>
          <Title order={2} ta="center">
            Vavilon
          </Title>
          {error && <Alert color="red">{error}</Alert>}
          <TextInput
            label={t.login.username}
            value={username}
            onChange={(event) => setUsername(event.currentTarget.value)}
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
          />
          <PasswordInput
            label={t.login.password}
            value={password}
            onChange={(event) => setPassword(event.currentTarget.value)}
            autoComplete="current-password"
            required
          />
          <Button type="submit" loading={submitting} disabled={!username.trim() || !password}>
            {t.login.signIn}
          </Button>
        </Stack>
      </Box>
    </Center>
  );
}
