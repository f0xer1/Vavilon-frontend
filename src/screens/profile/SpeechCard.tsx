import { Card, Stack, Switch, Title } from '@mantine/core';
import { useSpeakAnswers } from '../../db/hooks';
import { saveSpeakAnswers } from '../../db/settings';
import { useMessages } from '../../i18n/context';

export function SpeechCard() {
  const t = useMessages();
  const speakAnswers = useSpeakAnswers();

  return (
    <Card>
      <Stack gap="sm">
        <Title order={5}>{t.profile.speech.title}</Title>
        <Switch
          label={t.profile.speech.speakAnswers}
          description={t.profile.speech.speakAnswersDescription}
          checked={speakAnswers}
          onChange={(event) => void saveSpeakAnswers(event.currentTarget.checked)}
        />
      </Stack>
    </Card>
  );
}
