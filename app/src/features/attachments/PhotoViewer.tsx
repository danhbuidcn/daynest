import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, Image, Modal, Pressable, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { ConfirmDialog } from '@/components/Dialog';
import { Icon } from '@/components/Icon';
import { makeStyles, space, useTheme } from '@/theme';
import { signedUrls } from './api';
import type { PendingPhoto, SavedPhoto } from './usePhotoDraft';

type Item = { id: string; path?: string; uri?: string };

// Full-screen viewer (mockups D1–D3): swipe left/right, "n/total", delete with a question,
// a failed photo shows a message + "Try again". Saved photos load a signed link when opened.
export function PhotoViewer(props: ViewerProps) {
  // Mounted only while open, so the page index starts at `startIndex` each time.
  return props.visible ? <Viewer {...props} /> : null;
}

type ViewerProps = {
  visible: boolean;
  saved: SavedPhoto[];
  pending: PendingPhoto[];
  startIndex: number;
  onClose: () => void;
  onRemove: (id: string) => void;
};

function Viewer({
  visible,
  saved,
  pending,
  startIndex,
  onClose,
  onRemove,
}: ViewerProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useStyles();
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(startIndex);
  const [asking, setAsking] = useState(false);
  const listRef = useRef<FlatList<Item>>(null);
  const items: Item[] = [
    ...saved.map((a) => ({ id: a.id, path: a.path })),
    ...pending.map((p) => ({ id: p.id, uri: p.photo.uri })),
  ];
  const current = Math.min(index, items.length - 1);

  // Last photo deleted → nothing left to show.
  useEffect(() => {
    if (visible && items.length === 0) onClose();
  }, [visible, items.length, onClose]);

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <SafeAreaView style={styles.screen}>
        <View style={styles.bar}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('attachments.close')} hitSlop={8} onPress={onClose} style={styles.barButton}>
            <Icon name="close" size={24} color={colors.white} />
          </Pressable>
          <AppText weight="bold" color={colors.white}>
            {items.length ? t('attachments.viewerCount', { n: current + 1, total: items.length }) : ''}
          </AppText>
          <Pressable accessibilityRole="button" accessibilityLabel={t('attachments.delete')} hitSlop={8} onPress={() => setAsking(true)} style={styles.barButton}>
            <Icon name="trash" size={22} color={colors.white} />
          </Pressable>
        </View>
        <FlatList
          ref={listRef}
          data={items}
          horizontal
          pagingEnabled
          keyExtractor={(i) => i.id}
          initialScrollIndex={Math.min(startIndex, Math.max(items.length - 1, 0))}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
          renderItem={({ item }) => <Page item={item} width={width} />}
        />
      </SafeAreaView>
      <ConfirmDialog
        visible={asking}
        icon="trash"
        title={t('attachments.deleteTitle')}
        text={t('attachments.deleteText')}
        cancelLabel={t('attachments.notNow')}
        confirmLabel={t('attachments.delete')}
        onCancel={() => setAsking(false)}
        onConfirm={() => {
          setAsking(false);
          const item = items[current];
          if (item) onRemove(item.id);
        }}
      />
    </Modal>
  );
}

function Page({ item, width }: { item: Item; width: number }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useStyles();
  const [uri, setUri] = useState(item.uri);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>(item.uri ? 'ready' : 'loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const path = item.path;
    if (!path) return;
    let alive = true;
    signedUrls([path])
      .then((urls) => {
        if (!alive) return;
        if (urls[path]) setUri(urls[path]);
        else setState('error');
      })
      .catch(() => alive && setState('error'));
    return () => {
      alive = false;
    };
  }, [item.path, attempt]);

  const retry = () => {
    setState('loading');
    setAttempt((n) => n + 1);
  };

  return (
    <View style={[styles.page, { width }]}>
      {uri && state !== 'error' ? (
        <Image key={attempt} source={{ uri }} resizeMode="contain" style={styles.image} onLoad={() => setState('ready')} onError={() => setState('error')} />
      ) : null}
      {state === 'loading' ? <ActivityIndicator color={colors.white} style={styles.center} /> : null}
      {state === 'error' ? (
        <View style={styles.errorBox}>
          <Icon name="alert" size={32} color={colors.white} />
          <AppText color={colors.white} style={styles.errorText}>
            {t('attachments.loadFailed')}
          </AppText>
          <Pressable accessibilityRole="button" onPress={retry} style={styles.retry}>
            <AppText weight="bold" color={colors.white}>
              {t('attachments.reload')}
            </AppText>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(() => ({
  screen: { flex: 1, backgroundColor: '#000' },
  bar: { height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.md },
  barButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  page: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: '100%' },
  center: { position: 'absolute' },
  errorBox: { alignItems: 'center', gap: space.md, paddingHorizontal: space.xl },
  errorText: { textAlign: 'center' },
  retry: { minHeight: 44, paddingHorizontal: space.lg, justifyContent: 'center', borderRadius: 22, borderWidth: 1, borderColor: '#fff' },
}));
