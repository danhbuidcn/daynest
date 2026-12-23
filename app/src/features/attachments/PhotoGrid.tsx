import { useState } from 'react';
import { View } from 'react-native';

import { makeStyles, space } from '@/theme';
import { Thumb } from './PhotoRow';
import { PhotoViewer } from './PhotoViewer';
import type { usePhotoDraft } from './usePhotoDraft';
import { useTranslation } from 'react-i18next';

// 3-column photo grid under the note body (mockups C1–C2); tap opens the viewer.
export function PhotoGrid({ draft, onRetry }: { draft: ReturnType<typeof usePhotoDraft>; onRetry: () => void }) {
  const { t } = useTranslation();
  const styles = useStyles();
  const [viewing, setViewing] = useState<number | null>(null);
  if (draft.count === 0) return null;
  return (
    <View style={styles.grid}>
      {draft.kept.map((a, i) => (
        <View key={a.id} style={styles.cell}>
          <Thumb fill uri={a.thumbUrl} onPress={() => setViewing(i)} onRemove={() => draft.drop(a.id)} removeLabel={t('attachments.remove')} />
        </View>
      ))}
      {draft.pending.map((p, i) => (
        <View key={p.id} style={styles.cell}>
          <Thumb
            fill
            uri={p.photo.thumbUri}
            busy={p.status === 'uploading'}
            failed={p.status === 'error'}
            onPress={p.status === 'error' ? onRetry : () => setViewing(draft.kept.length + i)}
            onRemove={() => draft.drop(p.id)}
            removeLabel={t('attachments.remove')}
            retryLabel={t('attachments.retry')}
          />
        </View>
      ))}
      <PhotoViewer visible={viewing !== null} saved={draft.kept} pending={draft.pending} startIndex={viewing ?? 0} onClose={() => setViewing(null)} onRemove={draft.drop} />
    </View>
  );
}

const useStyles = makeStyles(() => ({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, paddingVertical: space.sm },
  cell: { width: '31.5%', aspectRatio: 1 },
}));
