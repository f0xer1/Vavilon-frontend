import { Group, Text } from '@mantine/core';
import { IconMicrophone } from '@tabler/icons-react';
import { useMessages } from '../../../../i18n/context';
import classes from './SwipeCard.module.css';

export function SayAloudLabel() {
  const t = useMessages();
  return (
    <Group gap="xxs" wrap="nowrap" className={classes.label}>
      <IconMicrophone size={16} />
      <Text size="sm">{t.session.swipe.sayAloud}</Text>
    </Group>
  );
}
