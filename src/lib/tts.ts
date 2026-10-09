import { useEffect, useState } from 'react';

const synth = typeof window === 'undefined' ? undefined : window.speechSynthesis;

const normalizeLang = (lang: string) => lang.toLowerCase().replace('_', '-');
const primaryLanguage = (lang: string) => normalizeLang(lang).split('-')[0];

function voicesFor(lang: string): SpeechSynthesisVoice[] {
  const voices = synth?.getVoices() ?? [];
  const exact = voices.filter((voice) => normalizeLang(voice.lang) === normalizeLang(lang));
  if (exact.length > 0) return exact;
  return voices.filter((voice) => primaryLanguage(voice.lang) === primaryLanguage(lang));
}

function bestVoice(lang: string): SpeechSynthesisVoice | undefined {
  const voices = voicesFor(lang);
  return voices.find((voice) => voice.localService) ?? voices[0];
}

export function speak(text: string, lang: string): void {
  const voice = bestVoice(lang);
  if (!synth || !voice || !text.trim()) return;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 0.9;
  synth.speak(utterance);
}

export function useCanSpeak(lang: string): boolean {
  const [, rerender] = useState(0);
  useEffect(() => {
    if (!synth) return;
    const onVoicesChanged = () => rerender((n) => n + 1);
    synth.addEventListener('voiceschanged', onVoicesChanged);
    return () => synth.removeEventListener('voiceschanged', onVoicesChanged);
  }, []);
  return voicesFor(lang).length > 0;
}
