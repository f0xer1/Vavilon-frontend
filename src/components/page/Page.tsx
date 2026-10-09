import { ActionIcon, Container, Group, Title } from '@mantine/core';
import { useWindowScroll } from '@mantine/hooks';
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
  return (
    <>
      <PageHeader title={title} backTo={backTo} actions={actions} />
      <Container size="sm" px="md" pt="xs" pb="xl">
        {children}
      </Container>
    </>
  );
}

function PageHeader({ title, backTo, actions }: Omit<PageProps, 'children'>) {
  const t = useMessages();
  const navigate = useNavigate();
  const [scroll] = useWindowScroll();
  return (
    <header className={classes.header} data-scrolled={scroll.y > 0 || undefined}>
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
      <Title order={backTo ? 3 : 1} className={classes.title} lineClamp={1}>
        {title}
      </Title>
      {actions && <Group gap="xxs">{actions}</Group>}
    </header>
  );
}
