import { ActivityIndicator, Image, Pressable, ScrollView, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Icon } from '@/components/Icon';
import { makeStyles, radius, space, useTheme } from '@/theme';
import type { PendingPhoto, SavedPhoto } from './usePhotoDraft';

const SIZE = 72;
export const THUMB_SIZE = SIZE;

// Row of 72×72 thumbnails: "×" removes, "!" marks a failed upload (tap to retry).
export function PhotoRow({
  saved,
  pending,
  onRemove,
  onRetry,
  onOpen,
}: {
  saved: SavedPhoto[];
  pending: PendingPhoto[];
  onRemove: (id: string) => void;
  onRetry: () => void;
  onOpen?: (index: number) => void;
}) {
  const { t } = useTranslation();
  const styles = useStyles();
  if (saved.length + pending.length === 0) return null;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {saved.map((a, i) => (
        <Thumb key={a.id} uri={a.thumbUrl} onPress={onOpen && (() => onOpen(i))} onRemove={() => onRemove(a.id)} removeLabel={t('attachments.remove')} />
      ))}
      {pending.map((p, i) => (
        <Thumb
          key={p.id}
          uri={p.photo.thumbUri}
          busy={p.status === 'uploading'}
          failed={p.status === 'error'}
          onPress={p.status === 'error' ? onRetry : onOpen && (() => onOpen(saved.length + i))}
          onRemove={() => onRemove(p.id)}
          removeLabel={t('attachments.remove')}
          retryLabel={t('attachments.retry')}
        />
      ))}
    </ScrollView>
  );
}

export function Thumb({
  fill,
  uri,
  busy,
  failed,
  onPress,
  onRemove,
  removeLabel,
  retryLabel,
}: {
  fill?: boolean;
  uri?: string;
  busy?: boolean;
  failed?: boolean;
  onPress?: () => void;
  onRemove: () => void;
  removeLabel: string;
  retryLabel?: string;
}) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <View style={fill ? styles.fillCell : styles.cell}>
      <Pressable style={fill ? styles.fillCell : undefined} accessibilityRole={onPress ? 'button' : 'image'} accessibilityLabel={failed ? retryLabel : undefined} disabled={!onPress} onPress={onPress}>
        {uri ? <Image source={{ uri }} style={fill ? styles.fillImage : styles.image} /> : <View style={[fill ? styles.fillImage : styles.image, { backgroundColor: colors.border }]} />}
        {busy ? (
          <View style={styles.overlay}>
            <ActivityIndicator color={colors.white} />
          </View>
        ) : null}
        {failed ? (
          <View style={[styles.overlay, { backgroundColor: colors.scrim }]}>
            <Icon name="alert" size={24} color={colors.white} />
          </View>
        ) : null}
      </Pressable>
      {busy ? null : (
        <Pressable accessibilityRole="button" accessibilityLabel={removeLabel} hitSlop={8} onPress={onRemove} style={[styles.remove, { backgroundColor: colors.text }]}>
          <Icon name="close" size={12} color={colors.white} />
        </Pressable>
      )}
    </View>
  );
}

const useStyles = makeStyles(() => ({
  row: { gap: space.sm, paddingTop: space.sm, paddingBottom: space.md, paddingRight: space.sm },
  cell: { width: SIZE, height: SIZE },
  fillCell: { width: '100%', height: '100%' },
  fillImage: { width: '100%', height: '100%', borderRadius: radius.card / 2 },
  image: { width: SIZE, height: SIZE, borderRadius: radius.card / 2 },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius.card / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.25)' },
  remove: { position: 'absolute', top: -6, right: -6, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
}));
