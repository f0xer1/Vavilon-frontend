import { Select } from '@mantine/core';
import { useMemo } from 'react';
import { useMessages, useUiLanguage } from '../../i18n/context';
import { UI_LOCALES } from '../../i18n/languages';
import { STUDY_LANGUAGES } from '../../lib/languages';

interface LanguageSelectProps {
  label: string;
  value: string;
  onChange: (code: string) => void;
}

export function LanguageSelect({ label, value, onChange }: LanguageSelectProps) {
  const t = useMessages();
  const locale = UI_LOCALES[useUiLanguage()];
  const options = useMemo(
    () =>
      STUDY_LANGUAGES.map((code) => ({ value: code, label: t.format.languageName(code) })).sort(
        (a, b) => a.label.localeCompare(b.label, locale),
      ),
    [t, locale],
  );

  return (
    <Select
      label={label}
      data={options}
      value={value}
      onChange={(code) => code && onChange(code)}
      searchable
      allowDeselect={false}
      nothingFoundMessage={t.blocks.form.noLanguageFound}
    />
  );
}
