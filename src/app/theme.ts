import {
  Button,
  createTheme,
  NumberInput,
  PasswordInput,
  SegmentedControl,
  Select,
  Textarea,
  TextInput,
} from '@mantine/core';

const iosFriendlySize = { defaultProps: { size: 'md' } };

export const theme = createTheme({
  primaryColor: 'indigo',
  defaultRadius: 'md',
  spacing: { xxs: 'calc(var(--mantine-spacing-xs) / 2)' },
  components: {
    Button: Button.extend(iosFriendlySize),
    TextInput: TextInput.extend(iosFriendlySize),
    Textarea: Textarea.extend(iosFriendlySize),
    PasswordInput: PasswordInput.extend(iosFriendlySize),
    Select: Select.extend(iosFriendlySize),
    NumberInput: NumberInput.extend(iosFriendlySize),
    SegmentedControl: SegmentedControl.extend({ defaultProps: { size: 'md', fullWidth: true } }),
  },
});
