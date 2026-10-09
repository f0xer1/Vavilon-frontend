import { Stack, Text } from '@mantine/core';
import { SpeakButton } from '../../../components/speech/SpeakButton';
import classes from '../Session.module.css';
import { cardFontSize } from './cardFontSize';

interface CardSideProps {
  text: string;
  lang: string;
  fontSize?: number;
}

export function CardSide({ text, lang, fontSize = cardFontSize(text) }: CardSideProps) {
  return (
    <Stack align="center" gap="xs">
      <Text className={classes.cardText} fz={fontSize} lh={1.3} fw={600}>
        {text}
      </Text>
      <SpeakButton text={text} lang={lang} />
    </Stack>
  );
}
