import type { ReactNode } from 'react';
import classes from '../Session.module.css';

export function CardLayout({ body, controls }: { body: ReactNode; controls: ReactNode }) {
  return (
    <>
      <div className={classes.body}>{body}</div>
      <div className={classes.footer}>{controls}</div>
    </>
  );
}
