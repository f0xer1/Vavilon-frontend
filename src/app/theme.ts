import {
  Badge,
  Button,
  Card,
  createTheme,
  Drawer,
  Modal,
  NumberInput,
  PasswordInput,
  SegmentedControl,
  Select,
  Textarea,
  TextInput,
} from '@mantine/core';

const iosFriendlySize = { defaultProps: { size: 'md' } };
const sheet = { defaultProps: { radius: 'lg' }, styles: { title: { fontWeight: 600 } } };

export const theme = createTheme({
  primaryColor: 'indigo',
  primaryShade: { light: 7, dark: 8 },
  defaultRadius: 'md',
  spacing: { xxs: 'calc(var(--mantine-spacing-xs) / 2)' },
  components: {
    Badge: Badge.extend({ defaultProps: { tt: 'none' } }),
    Button: Button.extend(iosFriendlySize),
    Card: Card.extend({ defaultProps: { radius: 'lg' } }),
    Drawer: Drawer.extend(sheet),
    Modal: Modal.extend(sheet),
    TextInput: TextInput.extend(iosFriendlySize),
    Textarea: Textarea.extend(iosFriendlySize),
    PasswordInput: PasswordInput.extend(iosFriendlySize),
    Select: Select.extend(iosFriendlySize),
    NumberInput: NumberInput.extend(iosFriendlySize),
    SegmentedControl: SegmentedControl.extend({ defaultProps: { size: 'md', fullWidth: true } }),
  },
});
