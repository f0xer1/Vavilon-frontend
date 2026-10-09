import { CardSide } from '../CardSide';
import type { CardFaces } from '../cardFaces';
import classes from './SwipeCard.module.css';

export function FlippingCard({ faces, flipped }: { faces: CardFaces; flipped: boolean }) {
  return (
    <div className={classes.card} data-flipped={flipped}>
      <div className={classes.face} inert={flipped}>
        <CardSide text={faces.prompt} lang={faces.promptLang} />
      </div>
      <div className={`${classes.face} ${classes.back}`} inert={!flipped}>
        <CardSide text={faces.answer} lang={faces.answerLang} />
      </div>
    </div>
  );
}
