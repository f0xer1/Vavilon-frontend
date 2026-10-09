import { CardSide } from '../CardSide';
import type { CardFaces } from '../cardFaces';
import deckClasses from '../deck/Deck.module.css';
import classes from './SwipeCard.module.css';
import { useOverflows } from './useOverflows';

interface FaceProps {
  text: string;
  lang: string;
  shown: boolean;
  back?: boolean;
}

function Face({ text, lang, shown, back }: FaceProps) {
  const { ref, overflows } = useOverflows<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={`${deckClasses.surface} ${classes.face} ${back ? classes.back : ''}`}
      data-scrollable={overflows}
      inert={!shown}
    >
      <CardSide text={text} lang={lang} />
    </div>
  );
}

export function FlippingCard({ faces, flipped }: { faces: CardFaces; flipped: boolean }) {
  return (
    <div className={classes.card} data-flipped={flipped}>
      <Face text={faces.prompt} lang={faces.promptLang} shown={!flipped} />
      <Face text={faces.answer} lang={faces.answerLang} shown={flipped} back />
    </div>
  );
}
