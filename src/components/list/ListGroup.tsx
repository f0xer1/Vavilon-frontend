import { Card, Divider } from '@mantine/core';
import { Children, Fragment, isValidElement, type ReactNode } from 'react';

export function ListGroup({ children }: { children: ReactNode }) {
  const rows = Children.toArray(children);
  return (
    <Card padding={0}>
      {rows.map((row, index) => (
        <Fragment key={isValidElement(row) ? row.key : index}>
          {index > 0 && <Divider ml="md" />}
          {row}
        </Fragment>
      ))}
    </Card>
  );
}
