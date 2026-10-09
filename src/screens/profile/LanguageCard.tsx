import { Paper, SegmentedControl, Stack, Title } from '@mantine/core';
import { saveUiLanguage } from '../../db/settings';
import { useMessages, useUiLanguage } from '../../i18n/context';
import { isUiLanguage, UI_LANGUAGE_NAMES, UI_LANGUAGES } from '../../i18n/languages';

const OPTIONS = UI_LANGUAGES.map((language) => ({
  value: language,
  label: UI_LANGUAGE_NAMES[language],
}));

export function LanguageCard() {
  const t = useMessages();
  const language = useUiLanguage();

  return (
    <Paper withBorder p="md">
      <Stack gap="sm">
        <Title order={5}>{t.profile.language}</Title>
        <SegmentedControl
          fullWidth
          value={language}
          data={OPTIONS}
          onChange={(value) => {
            if (isUiLanguage(value)) void saveUiLanguage(value);
          }}
        />
      </Stack>
    </Paper>
  );
}
