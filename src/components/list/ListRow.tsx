import { Box, Group, Text, UnstyledButton } from '@mantine/core';
import type { ReactNode } from 'react';
import classes from './ListRow.module.css';

interface ListRowProps {
  title: ReactNode;
  details?: ReactNode;
  aside?: ReactNode;
  trailing?: ReactNode;
  onClick: () => void;
}

export function ListRow({ title, details, aside, trailing, onClick }: ListRowProps) {
  return (
    <Group wrap="nowrap" gap={0} pr={trailing ? 'xs' : 0}>
      <UnstyledButton className={classes.row} onClick={onClick}>
        <Box flex={1} miw={0}>
          <Text fw={600} truncate>
            {title}
          </Text>
          {details && (
            <Text size="sm" c="dimmed" truncate>
              {details}
            </Text>
          )}
        </Box>
        {aside}
      </UnstyledButton>
      {trailing}
    </Group>
  );
}
