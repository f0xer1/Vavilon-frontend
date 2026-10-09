import { Select } from '@mantine/core';
import { LANGUAGES } from '../../lib/languages';

const OPTIONS = LANGUAGES.map((language) => ({ value: language.code, label: language.name }));

interface LanguageSelectProps {
  label: string;
  value: string;
  onChange: (code: string) => void;
}

export function LanguageSelect({ label, value, onChange }: LanguageSelectProps) {
  return (
    <Select
      label={label}
      data={OPTIONS}
      value={value}
      onChange={(code) => code && onChange(code)}
      searchable
      allowDeselect={false}
      nothingFoundMessage="No matching language"
    />
  );
}
