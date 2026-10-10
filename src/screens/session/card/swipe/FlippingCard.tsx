import type { ReactNode } from 'react';
import { CardSide } from '../CardSide';
import type { CardFaces } from '../cardFaces';
import deckClasses from '../deck/Deck.module.css';
import { SayAloudLabel } from './SayAloudLabel';
import classes from './SwipeCard.module.css';
import { useOverflows } from './useOverflows';

interface FaceProps {
  text: string;
  lang: string;
  shown: boolean;
  back?: boolean;
  label?: ReactNode;
}

function Face({ text, lang, shown, back, label }: FaceProps) {
  const { ref, overflows } = useOverflows<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={`${deckClasses.surface} ${classes.face} ${back ? classes.back : ''}`}
      data-scrollable={overflows}
      inert={!shown}
    >
      {label}
      <CardSide text={text} lang={lang} />
    </div>
  );
}

export function FlippingCard({ faces, flipped }: { faces: CardFaces; flipped: boolean }) {
  return (
    <div className={classes.card} data-flipped={flipped}>
      <Face
        text={faces.prompt}
        lang={faces.promptLang}
        shown={!flipped}
        label={faces.production && <SayAloudLabel />}
      />
      <Face text={faces.answer} lang={faces.answerLang} shown={flipped} back />
    </div>
  );
}
