import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { DialogShell } from '@/components/Dialog';
import { Icon, type IconName } from '@/components/Icon';
import { useToast } from '@/components/Toast';
import { CameraPermissionError } from '@/lib/attachments';
import { makeStyles, radius, space, useTheme } from '@/theme';
import { PermissionDialog } from './PermissionDialog';
import { PhotoRow } from './PhotoRow';
import { PhotoViewer } from './PhotoViewer';
import { cameraPermission, pickFromLibrary, takePhoto } from './pick';
import type { usePhotoDraft } from './usePhotoDraft';

type Source = 'camera' | 'library';

// "Ảnh n/3" line + centered source box + camera permission box + thumbnail row (mockups A1–A6).
// `layout="button"` renders only a toolbar icon (note editor); the grid is `PhotoGrid`.
export function PhotoField({
  draft,
  limit,
  onRetry,
  layout = 'line',
}: {
  draft: ReturnType<typeof usePhotoDraft>;
  limit: number;
  onRetry: () => void;
  layout?: 'line' | 'button';
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useStyles();
  const toast = useToast();
  const [source, setSource] = useState(false);
  const [permission, setPermission] = useState<'ask' | 'blocked' | null>(null);
  const [viewing, setViewing] = useState<number | null>(null);
  const full = draft.slots <= 0;

  const open = () => (full ? toast(t('attachments.limit', { count: limit })) : setSource(true));

  const run = async (kind: Source) => {
    try {
      if (kind === 'library') {
        draft.add(await pickFromLibrary(draft.slots));
        return;
      }
      const photo = await takePhoto();
      if (photo) draft.add([photo]);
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
    <View>
      {layout === 'button' ? (
        <Pressable accessibilityRole="button" accessibilityLabel={t('attachments.addPhoto')} onPress={open} style={[styles.tool, full && styles.dim]}>
          <Icon name="image" size={22} color={colors.primaryDark} />
        </Pressable>
      ) : (
        <>
          <Pressable accessibilityRole="button" onPress={open} style={[styles.line, full && styles.dim]}>
            <Icon name="image" size={22} color={colors.primaryDark} />
            <AppText style={styles.grow}>{t('attachments.row')}</AppText>
            <AppText color={colors.textMuted}>{`${draft.count}/${limit}`}</AppText>
            <Icon name="chevron" size={18} color={colors.textMuted} />
          </Pressable>
          <PhotoRow saved={draft.kept} pending={draft.pending} onRemove={draft.drop} onRetry={onRetry} onOpen={setViewing} />
          <PhotoViewer visible={viewing !== null} saved={draft.kept} pending={draft.pending} startIndex={viewing ?? 0} onClose={() => setViewing(null)} onRemove={draft.drop} />
        </>
      )}
      <DialogShell visible={source} onClose={() => setSource(false)} compact>
        <AppText variant="heading" style={styles.center}>
          {t('attachments.sourceTitle')}
        </AppText>
        <SourceOption icon="camera" label={t('attachments.camera')} onPress={() => void choose('camera')} />
        <SourceOption icon="image" label={t('attachments.library')} onPress={() => void choose('library')} />
      </DialogShell>
      <PermissionDialog
        visible={permission !== null}
        blocked={permission === 'blocked'}
        onCancel={() => setPermission(null)}
        onAllow={() => {
          const blocked = permission === 'blocked';
          setPermission(null);
          // Blocked: the dialog already opened Settings. Otherwise the system prompt comes next.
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
  line: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.md },
  tool: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radius.icon + 2, backgroundColor: colors.primarySoft },
  dim: { opacity: 0.5 },
  grow: { flex: 1, minWidth: 0 },
  center: { textAlign: 'center', marginBottom: space.md },
  option: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.md, borderRadius: radius.card },
}));
