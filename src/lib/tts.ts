import { useEffect, useState } from 'react';

const synth = typeof window === 'undefined' ? undefined : window.speechSynthesis;

const normalizeLang = (lang: string) => lang.toLowerCase().replace('_', '-');
const primaryLanguage = (lang: string) => normalizeLang(lang).split('-')[0];

let current: SpeechSynthesisUtterance | undefined;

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

function unstick(engine: SpeechSynthesis) {
  if (engine.speaking || engine.pending) engine.cancel();
  if (engine.paused) engine.resume();
}

function utteranceOf(text: string, lang: string, voice: SpeechSynthesisVoice | undefined) {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = voice?.lang ?? lang;
  if (voice) utterance.voice = voice;
  utterance.rate = 0.9;
  return utterance;
}

const isInterruption = (error: string) => error === 'interrupted' || error === 'canceled';

function say(engine: SpeechSynthesis, utterance: SpeechSynthesisUtterance) {
  current = utterance;
  utterance.onend = () => {
    if (current === utterance) current = undefined;
  };
  engine.speak(utterance);
}

export function speak(text: string, lang: string): void {
  const voice = bestVoice(lang);
  if (!synth || !voice || !text.trim()) return;
  unstick(synth);
  const utterance = utteranceOf(text, lang, voice);
  utterance.onerror = (event) => {
    if (current !== utterance || isInterruption(event.error)) return;
    say(synth, utteranceOf(text, lang, undefined));
  };
  say(synth, utterance);
}

function resetWhenShown() {
  if (document.visibilityState === 'visible') synth?.cancel();
}

if (synth && typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', resetWhenShown);
  window.addEventListener('pageshow', resetWhenShown);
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
