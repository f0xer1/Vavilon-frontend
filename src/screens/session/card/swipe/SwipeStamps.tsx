import { useMessages } from '../../../../i18n/context';
import classes from './SwipeCard.module.css';

export function SwipeStamps({ progress }: { progress: number }) {
  const t = useMessages();
  return (
    <>
      <div
        className={`${classes.stamp} ${classes.known}`}
        style={{ opacity: progress }}
        aria-hidden
      >
        {t.session.flip.knewIt}
      </div>
      <div
        className={`${classes.stamp} ${classes.missed}`}
        style={{ opacity: -progress }}
        aria-hidden
      >
        {t.session.flip.didntKnow}
      </div>
    </>
  );
}
