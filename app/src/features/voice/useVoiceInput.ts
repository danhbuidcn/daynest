import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { useCallback, useEffect, useRef, useState } from 'react';

import { failureOf, NO_SPEECH_MS, SILENCE_STOP_MS, type VoiceFailure } from '@/lib/voice';

// Set once the device says it cannot recognise speech: the mic stays hidden until the app restarts.
let unavailable = false;

export const voiceSupported = () => !unavailable && ExpoSpeechRecognitionModule.isRecognitionAvailable();

type Options = {
  lang: string;
  onText: (text: string) => void;
  onFail: (reason: VoiceFailure) => void;
};

// One take: ask for the mic, listen, stop after 2 s of quiet (15 s with nothing), hand over the text.
export function useVoiceInput({ lang, onText, onFail }: Options) {
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState('');
  const text = useRef('');
  const finished = useRef(true);
  const quiet = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef({ onText, onFail });
  useEffect(() => {
    latest.current = { onText, onFail };
  });

  const clearTimer = () => clearTimeout(quiet.current);

  const finish = useCallback((reason: VoiceFailure | null) => {
    if (finished.current) return;
    finished.current = true;
    clearTimer();
    setListening(false);
    if (reason) latest.current.onFail(reason);
    else if (text.current.trim()) latest.current.onText(text.current.trim());
    else latest.current.onFail('silence');
  }, []);

  useSpeechRecognitionEvent('result', (e) => {
    if (finished.current) return;
    text.current = e.results[0]?.transcript ?? text.current;
    setHeard(text.current);
    clearTimer();
    quiet.current = setTimeout(() => ExpoSpeechRecognitionModule.stop(), SILENCE_STOP_MS);
  });
  useSpeechRecognitionEvent('error', (e) => {
    const failure = failureOf(e.error);
    if (failure === 'unavailable') unavailable = true;
    if (failure === 'silence' && text.current.trim()) finish(null);
    else if (failure) finish(failure);
    else {
      finished.current = true;
      setListening(false);
    }
  });
  useSpeechRecognitionEvent('end', () => finish(null));

  useEffect(
    () => () => {
      clearTimeout(quiet.current);
      if (!finished.current) ExpoSpeechRecognitionModule.abort();
    },
    [],
  );

  const start = useCallback(async () => {
    const perm = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!perm.granted) return latest.current.onFail('permission');
    text.current = '';
    setHeard('');
    finished.current = false;
    setListening(true);
    quiet.current = setTimeout(() => {
      finish('silence');
      ExpoSpeechRecognitionModule.abort();
    }, NO_SPEECH_MS);
    ExpoSpeechRecognitionModule.start({ lang, interimResults: true, maxAlternatives: 1 });
  }, [lang, finish]);

  // "Xong": stop and keep what was heard.
  const done = useCallback(() => ExpoSpeechRecognitionModule.stop(), []);
  // "Huỷ": stop and drop it.
  const cancel = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    clearTimer();
    setListening(false);
    ExpoSpeechRecognitionModule.abort();
  }, []);

  return { listening, heard, start, done, cancel };
}
