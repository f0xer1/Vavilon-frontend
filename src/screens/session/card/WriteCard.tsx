import { Alert, Button, Group, Stack, Text, TextInput } from '@mantine/core';
import { IconCheck } from '@tabler/icons-react';
import { useState } from 'react';
import { SpeakButton } from '../../../components/speech/SpeakButton';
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
        Далі
      </Button>
      {!verdict && (
        <Button variant="subtle" onClick={() => onAnswer(true)}>
          Зарахувати як правильно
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
          placeholder="Відповідь"
          lang={faces.answerLang}
          autoFocus
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
        />
        <Group grow>
          <Button variant="default" onClick={() => setVerdict(false)}>
            Не знаю
          </Button>
          <Button type="submit">Перевірити</Button>
        </Group>
      </Stack>
    </form>
  );

  return <CardLayout body={body} controls={controls} />;
}

function Verdict({ correct, input, faces }: { correct: boolean; input: string; faces: CardFaces }) {
  return (
    <Alert
      color={correct ? 'green' : 'red'}
      title={correct ? 'Правильно' : 'Неправильно'}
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
