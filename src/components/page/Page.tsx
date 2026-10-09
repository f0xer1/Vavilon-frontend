import { ActionIcon, Container, Group, Title } from '@mantine/core';
import { IconChevronLeft } from '@tabler/icons-react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { useMessages } from '../../i18n/context';
import classes from './Page.module.css';

interface PageProps {
  title: ReactNode;
  backTo?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function Page({ title, backTo, actions, children }: PageProps) {
  const t = useMessages();
  const navigate = useNavigate();
  return (
    <>
      <header className={classes.header}>
        {backTo && (
          <ActionIcon
            variant="subtle"
            size="lg"
            aria-label={t.common.actions.back}
            onClick={() => navigate(backTo)}
          >
            <IconChevronLeft />
          </ActionIcon>
        )}
        <Title order={3} className={classes.title} lineClamp={1}>
          {title}
        </Title>
        {actions && <Group gap="xxs">{actions}</Group>}
      </header>
      <Container size="sm" px="md" py="md">
        {children}
      </Container>
    </>
  );
}
