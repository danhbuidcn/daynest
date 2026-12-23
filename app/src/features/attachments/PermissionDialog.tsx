import { Linking } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ConfirmDialog } from '@/components/Dialog';

// Centered box shown before the system camera prompt, and after a refusal (then it opens Settings).
export function PermissionDialog({
  visible,
  blocked,
  onAllow,
  onCancel,
}: {
  visible: boolean;
  blocked: boolean;
  onAllow: () => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation();
  return (
    <ConfirmDialog
      visible={visible}
      icon="camera"
      tone="warning"
      title={t('attachments.cameraTitle')}
      text={blocked ? t('attachments.cameraBlockedText') : t('attachments.cameraText')}
      cancelLabel={t('attachments.notNow')}
      confirmLabel={blocked ? t('attachments.openSettings') : t('attachments.allow')}
      onCancel={onCancel}
      onConfirm={() => {
        if (blocked) void Linking.openSettings();
        onAllow();
      }}
    />
  );
}
