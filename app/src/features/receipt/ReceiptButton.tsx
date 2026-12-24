import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { DialogShell } from '@/components/Dialog';
import { Icon, type IconName } from '@/components/Icon';
import { useToast } from '@/components/Toast';
import { CameraPermissionError } from '@/lib/attachments';
import { RECEIPT_SCAN_ENABLED } from '@/lib/receipt';
import { makeStyles, radius, space, useTheme } from '@/theme';
import { PermissionDialog } from '@/features/attachments/PermissionDialog';
import { cameraPermission, pickFromLibrary, takePhoto, type CompressedPhoto } from '@/features/attachments/pick';

type Source = 'camera' | 'library';

// "Scan receipt" pill on its own line under the amount + mic (mockups A1–A4). Expense form only:
// the caller renders it for the Expense tab. It returns the chosen photo; the flow is wired elsewhere.
export function ReceiptButton({
  slots,
  limit,
  onPhoto,
}: {
  // Free places left in the photo row (S9 limit is 3).
  slots: number;
  limit: number;
  onPhoto: (photo: CompressedPhoto) => void;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useStyles();
  const toast = useToast();
  const [source, setSource] = useState(false);
  const [permission, setPermission] = useState<'ask' | 'blocked' | null>(null);
  const full = slots <= 0;

  if (!RECEIPT_SCAN_ENABLED) return null;

  const open = () => (full ? toast(t('attachments.limit', { count: limit })) : setSource(true));

  const run = async (kind: Source) => {
    try {
      const photo = kind === 'library' ? (await pickFromLibrary(1))[0] : await takePhoto();
      if (photo) onPhoto(photo);
    } catch (e) {
      if (e instanceof CameraPermissionError) setPermission('blocked');
      else toast(t('attachments.pickFailed'), 'error');
    }
  };

  const choose = async (kind: Source) => {
    setSource(false);
    if (kind === 'camera') {
      const state = await cameraPermission();
      if (state !== 'granted') {
        setPermission(state);
        return;
      }
    }
    await run(kind);
  };

  return (
    <View style={styles.row}>
      <Pressable accessibilityRole="button" onPress={open} style={[styles.pill, full && styles.dim]}>
        <Icon name="camera" size={20} color={colors.primaryDark} />
        <AppText color={colors.primaryDark}>{t('receipt.scan')}</AppText>
      </Pressable>
      <DialogShell visible={source} onClose={() => setSource(false)} compact>
        <AppText variant="heading" style={styles.center}>
          {t('receipt.scanTitle')}
        </AppText>
        <AppText color={colors.textMuted} style={styles.center}>
          {t('receipt.hint')}
        </AppText>
        <SourceOption icon="camera" label={t('receipt.takePhoto')} onPress={() => void choose('camera')} />
        <SourceOption icon="image" label={t('receipt.choosePhoto')} onPress={() => void choose('library')} />
        <Pressable accessibilityRole="button" onPress={() => setSource(false)} style={styles.cancel}>
          <AppText color={colors.textMuted}>{t('receipt.cancel')}</AppText>
        </Pressable>
      </DialogShell>
      <PermissionDialog
        visible={permission !== null}
        blocked={permission === 'blocked'}
        onCancel={() => setPermission(null)}
        onAllow={() => {
          const blocked = permission === 'blocked';
          setPermission(null);
          if (!blocked) void run('camera');
        }}
      />
    </View>
  );
}

function SourceOption({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.option}>
      <Icon name={icon} size={24} color={colors.primaryDark} />
      <AppText weight="bold">{label}</AppText>
    </Pressable>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  row: { flexDirection: 'row', marginTop: space.sm },
  pill: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  dim: { opacity: 0.45 },
  center: { textAlign: 'center', marginBottom: space.md },
  option: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.md, borderRadius: radius.card },
  cancel: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
}));
