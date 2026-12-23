import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { DialogShell } from '@/components/Dialog';
import { Icon } from '@/components/Icon';
import { makeStyles, space, useTheme } from '@/theme';

const BARS = [10, 22, 34, 18, 28, 40, 24, 14, 30, 20, 12];

// Centered "Listening…" box (mockups B1–B2): live text appears as the user speaks.
export function ListeningDialog({
  visible,
  heard,
  example,
  onCancel,
  onDone,
}: {
  visible: boolean;
  heard: string;
  example: string;
  onCancel: () => void;
  onDone: () => void;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <DialogShell visible={visible} onClose={onCancel}>
      <View style={styles.pulse}>
        <Icon name="mic" size={30} color={colors.white} />
      </View>
      <AppText variant="heading" style={styles.center}>
        {t('voice.listening')}
      </AppText>
      <View style={styles.wave}>
        {BARS.map((h, i) => (
          <View key={i} style={[styles.bar, { height: h }]} />
        ))}
      </View>
      <AppText variant={heard ? 'heading' : 'body'} color={heard ? undefined : colors.textMuted} style={styles.center}>
        {heard ? `“${heard}”` : example}
      </AppText>
      <View style={styles.actions}>
        <Button label={t('voice.cancel')} variant="secondary" onPress={onCancel} style={styles.flex} />
        <Button label={t('voice.done')} onPress={onDone} style={styles.flex} />
      </View>
    </DialogShell>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  pulse: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderWidth: 10,
    borderColor: colors.primarySoft,
  },
  wave: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, height: 44 },
  bar: { width: 5, borderRadius: 3, backgroundColor: colors.primary },
  actions: { flexDirection: 'row', gap: space.md, marginTop: space.sm },
}));
