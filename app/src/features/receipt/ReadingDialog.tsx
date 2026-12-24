import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Image, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { DialogShell } from '@/components/Dialog';
import { makeStyles, radius, space, useTheme } from '@/theme';

// "Reading the receipt…" box (mockup B1): photo + spinner; Cancel keeps the form and the photo.
export function ReadingDialog({ visible, photoUri, onCancel }: { visible: boolean; photoUri?: string; onCancel: () => void }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <DialogShell visible={visible} onClose={onCancel} compact>
      <View style={styles.thumb}>
        {photoUri ? <Image source={{ uri: photoUri }} style={styles.image} resizeMode="cover" /> : null}
        <View style={styles.spin}>
          <ActivityIndicator color={colors.white} />
        </View>
      </View>
      <AppText variant="heading" style={styles.center}>
        {t('receipt.reading')}
      </AppText>
      <Button label={t('receipt.cancel')} variant="secondary" onPress={onCancel} />
    </DialogShell>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  thumb: { width: 96, height: 128, alignSelf: 'center', borderRadius: radius.card - 8, overflow: 'hidden', backgroundColor: colors.border, marginBottom: space.md },
  image: { width: '100%', height: '100%' },
  spin: { ...{ position: 'absolute' as const, left: 0, right: 0, top: 0, bottom: 0 }, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.35)' },
  center: { textAlign: 'center', marginBottom: space.md },
}));
