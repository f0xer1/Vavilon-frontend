import { Card, SegmentedControl, Stack, Title } from '@mantine/core';
import { saveUiLanguage } from '../../db/settings';
import { useMessages, useUiLanguage } from '../../i18n/context';
import { isUiLanguage, UI_LANGUAGE_OPTIONS } from '../../i18n/languages';

export function LanguageCard() {
  const t = useMessages();
  const language = useUiLanguage();

  return (
    <Card>
      <Stack gap="sm">
        <Title order={5}>{t.profile.language}</Title>
        <SegmentedControl
          fullWidth
          value={language}
          data={UI_LANGUAGE_OPTIONS}
          onChange={(value) => {
            if (isUiLanguage(value)) void saveUiLanguage(value);
          }}
        />
      </Stack>
    </Card>
  );
}
