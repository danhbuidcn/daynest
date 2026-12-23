import { useCallback, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking } from 'react-native';

import { ConfirmDialog } from '@/components/Dialog';
import { useToast } from '@/components/Toast';
import { useOnline } from '@/features/network/useOnline';
import { speechLang, type VoiceFailure } from '@/lib/voice';
import { ListeningDialog } from './ListeningDialog';
import { useVoiceInput, voiceSupported } from './useVoiceInput';

// Everything a screen needs for voice input: `open()` for the mic button, `dialogs` to render, and
// `onText` called with what was heard. Language follows the app language (Settings).
export function useVoice({ onText, onFail, example }: { onText: (text: string) => void; onFail?: (reason: VoiceFailure) => void; example: string }): {
  supported: boolean;
  open: () => void;
  dialogs: ReactNode;
} {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const { canWrite } = useOnline();
  const [denied, setDenied] = useState(false);
  const [, hide] = useState(0);

  const fail = useCallback(
    (reason: VoiceFailure) => {
      onFail?.(reason);
      if (reason === 'permission') setDenied(true);
      else if (reason === 'unavailable') {
        toast(t('voice.unavailable'), 'error');
        hide((n) => n + 1); // re-render so the mic disappears
      } else if (reason === 'network') toast(t('voice.offline'), 'error');
      else toast(t('voice.silence'), 'error');
    },
    [onFail, toast, t],
  );
  const voice = useVoiceInput({ lang: speechLang(i18n.language), onText, onFail: fail });

  const open = () => {
    if (!canWrite) return toast(t('voice.offline'), 'error');
    void voice.start();
  };

  const dialogs = (
    <>
      <ListeningDialog visible={voice.listening} heard={voice.heard} example={example} onCancel={voice.cancel} onDone={voice.done} />
      <ConfirmDialog
        visible={denied}
        icon="mic"
        tone="warning"
        title={t('voice.micTitle')}
        text={t('voice.micText')}
        cancelLabel={t('voice.close')}
        confirmLabel={t('voice.openSettings')}
        onCancel={() => setDenied(false)}
        onConfirm={() => {
          setDenied(false);
          void Linking.openSettings();
        }}
      />
    </>
  );
  return { supported: voiceSupported(), open, dialogs };
}
