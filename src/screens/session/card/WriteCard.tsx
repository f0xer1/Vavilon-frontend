import { Alert, Button, Group, Stack, Text, TextInput } from '@mantine/core';
import { IconCheck } from '@tabler/icons-react';
import { useState } from 'react';
import { SpeakButton } from '../../../components/speech/SpeakButton';
import { useMessages } from '../../../i18n/context';
import { isCorrectAnswer } from '../../../lib/answer';
import classes from '../Session.module.css';
import { CardLayout } from './CardLayout';
import { CardSide } from './CardSide';
import type { CardFaces } from './cardFaces';

interface WriteCardProps {
  faces: CardFaces;
  onAnswer: (correct: boolean) => void;
}

export function WriteCard({ faces, onAnswer }: WriteCardProps) {
  const t = useMessages();
  const [input, setInput] = useState('');
  const [verdict, setVerdict] = useState<boolean | null>(null);
  const checked = verdict !== null;

  const body = (
    <>
      <CardSide text={faces.prompt} lang={faces.promptLang} />
      {checked && <Verdict correct={verdict} input={input} faces={faces} />}
    </>
  );

  const controls = checked ? (
    <Stack gap="xs">
      <Button size="lg" autoFocus onClick={() => onAnswer(verdict)}>
        {t.common.actions.next}
      </Button>
      {!verdict && (
        <Button variant="subtle" onClick={() => onAnswer(true)}>
          {t.session.write.countAsCorrect}
        </Button>
      )}
    </Stack>
  ) : (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setVerdict(isCorrectAnswer(input, faces.answer));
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
        <Group grow>
          <Button variant="default" onClick={() => setVerdict(false)}>
            {t.session.write.dontKnow}
          </Button>
          <Button type="submit">{t.session.write.check}</Button>
        </Group>
      </Stack>
    </form>
  );

  return <CardLayout body={body} controls={controls} />;
}

function Verdict({ correct, input, faces }: { correct: boolean; input: string; faces: CardFaces }) {
  const t = useMessages();
  return (
    <Alert
      color={correct ? 'green' : 'red'}
      title={correct ? t.session.write.correct : t.session.write.incorrect}
      icon={correct ? <IconCheck /> : undefined}
    >
      <Stack gap={4}>
        {!correct && input.trim() && (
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
      </Stack>
    </Alert>
  );
}
