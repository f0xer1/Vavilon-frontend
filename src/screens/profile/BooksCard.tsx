import { Card, SegmentedControl, Stack, Text, Title } from '@mantine/core';
import { useTranslateTo } from '../../db/hooks';
import { saveTranslateTo } from '../../db/settings';
import { useMessages } from '../../i18n/context';
import { isUiLanguage, UI_LANGUAGE_OPTIONS } from '../../i18n/languages';

export function BooksCard() {
  const t = useMessages();
  const translateTo = useTranslateTo();
  if (!translateTo) return null;

  return (
    <Card>
      <Stack gap="sm">
        <Title order={5}>{t.profile.books.title}</Title>
        <Text size="sm">{t.profile.books.translateTo}</Text>
        <SegmentedControl
          value={translateTo}
          data={UI_LANGUAGE_OPTIONS}
          onChange={(value) => {
            if (isUiLanguage(value)) void saveTranslateTo(value);
          }}
        />
        <Text size="xs" c="dimmed">
          {t.profile.books.description}
        </Text>
      </Stack>
    </Card>
  );
}
