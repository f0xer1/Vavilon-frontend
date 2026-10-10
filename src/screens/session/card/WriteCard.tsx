import { Alert, Button, Group, Stack, Text, TextInput } from '@mantine/core';
import { IconBulb, IconCheck } from '@tabler/icons-react';
import { useState } from 'react';
import { SpeakButton } from '../../../components/speech/SpeakButton';
import { useMessages } from '../../../i18n/context';
import { answerHint, isCorrectAnswer, maxHintLetters } from '../../../lib/answer';
import classes from '../Session.module.css';
import { CardLayout } from './CardLayout';
import { CardSide } from './CardSide';
import type { CardFaces } from './cardFaces';
import { useSpeakAnswer } from './useSpeakAnswer';

type Verdict = 'correct' | 'hinted' | 'incorrect';

interface WriteCardProps {
  faces: CardFaces;
  onAnswer: (correct: boolean) => void;
}

export function WriteCard({ faces, onAnswer }: WriteCardProps) {
  const t = useMessages();
  const [input, setInput] = useState('');
  const [hintLetters, setHintLetters] = useState(0);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const hintLimit = maxHintLetters(faces.answer);
  const speakAnswer = useSpeakAnswer(faces);

  const reveal = (result: Verdict) => {
    setVerdict(result);
    speakAnswer();
  };

  const check = () => {
    if (!isCorrectAnswer(input, faces.answer)) reveal('incorrect');
    else reveal(hintLetters > 0 ? 'hinted' : 'correct');
  };

  const body = (
    <>
      <CardSide text={faces.prompt} lang={faces.promptLang} />
      {verdict && <VerdictAlert verdict={verdict} input={input} faces={faces} />}
    </>
  );

  const controls = verdict ? (
    <Stack gap="xs">
      <Button size="lg" autoFocus onClick={() => onAnswer(verdict === 'correct')}>
        {t.common.actions.next}
      </Button>
      {verdict !== 'correct' && (
        <Button variant="subtle" onClick={() => onAnswer(true)}>
          {t.session.write.countAsCorrect}
        </Button>
      )}
    </Stack>
  ) : (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        check();
      }}
    >
      <Stack gap="xs">
        <TextInput
          value={input}
          onChange={(event) => setInput(event.currentTarget.value)}
          placeholder={t.session.write.placeholder}
          lang={faces.answerLang}
          autoFocus
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
        />
        <Group justify="space-between" wrap="nowrap" gap="xs">
          <Text fw={600} lang={faces.answerLang} className={classes.cardText}>
            {hintLetters > 0 ? `${answerHint(faces.answer, hintLetters)}…` : ''}
          </Text>
          <Button
            variant="subtle"
            size="compact-sm"
            leftSection={<IconBulb size={16} />}
            disabled={hintLetters >= hintLimit}
            onClick={() => setHintLetters(hintLetters + 1)}
          >
            {t.session.write.hint}
          </Button>
        </Group>
        <Group grow>
          <Button variant="default" onClick={() => reveal('incorrect')}>
            {t.session.write.dontKnow}
          </Button>
          <Button type="submit">{t.session.write.check}</Button>
        </Group>
      </Stack>
    </form>
  );

  return <CardLayout body={body} controls={controls} />;
}

const VERDICT_COLORS: Record<Verdict, string> = {
  correct: 'green',
  hinted: 'yellow',
  incorrect: 'red',
};

function VerdictAlert({
  verdict,
  input,
  faces,
}: {
  verdict: Verdict;
  input: string;
  faces: CardFaces;
}) {
  const t = useMessages();
  const titles: Record<Verdict, string> = {
    correct: t.session.write.correct,
    hinted: t.session.write.hinted,
    incorrect: t.session.write.incorrect,
  };
  return (
    <Alert
      color={VERDICT_COLORS[verdict]}
      title={titles[verdict]}
      icon={verdict === 'incorrect' ? undefined : <IconCheck />}
    >
      <Stack gap="xxs">
        {verdict === 'incorrect' && input.trim() && (
          <Text size="sm" td="line-through">
            {input}
          </Text>
        )}
        <Group gap="xs" wrap="nowrap">
          <Text fw={600} className={classes.cardText}>
            {faces.answer}
          </Text>
          <SpeakButton text={faces.answer} lang={faces.answerLang} />
        </Group>
        {verdict === 'hinted' && (
          <Text size="sm" c="dimmed">
            {t.session.write.hintedNote}
          </Text>
        )}
      </Stack>
    </Alert>
  );
}
