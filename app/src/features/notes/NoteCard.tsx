import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { useAuth } from '@/features/auth/AuthProvider';
import { todayIn } from '@/lib/calendar/timeZone';
import { toHex, type AppColor } from '@/lib/colors';
import { checklistProgress, noteHeadline } from '@/lib/notes';
import { makeStyles, radius, space, useTheme } from '@/theme';
import type { Note } from './note';

const pad = (n: number) => String(n).padStart(2, '0');

// Thẻ note (màn 16): viền trái màu danh mục · tiêu đề 1 dòng · 3 dòng nội dung, or "2/5 mục" when the
// note has a checklist · ngày · ghim · `⋯`. `onMore` gets the window position of `⋯` to anchor the menu.
export function NoteCard({
  note,
  color,
  dateLabel,
  onPress,
  onMore,
}: {
  note: Note;
  color: AppColor | null;
  dateLabel?: (date: string) => string;
  onPress?: () => void;
  onMore?: (anchor: { x: number; y: number; width: number; height: number }) => void;
}) {
  const { colors } = useTheme();
  const styles = useStyles();
  const { t } = useTranslation();
  const { settings } = useAuth();
  const moreRef = useRef<View>(null);
  const progress = checklistProgress(note.checklist);
  const changed = todayIn(settings.timeZone, new Date(note.deletedAt ?? note.updatedAt));
  const thisYear = changed.year === todayIn(settings.timeZone).year;
  const date = `${pad(changed.day)}/${pad(changed.month)}${thisYear ? '' : `/${changed.year}`}`;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.card, { borderLeftColor: color ? toHex(color) : colors.border }, pressed && styles.pressed]}>
      {note.pinned ? (
        <View style={styles.pin}>
          <Icon name="pin" size={16} color={colors.primaryDark} />
        </View>
      ) : null}
      <AppText variant="heading" numberOfLines={1} style={[styles.title, styles.titleText]}>
        {noteHeadline(note) || t('notes.untitled')}
      </AppText>
      {progress.total === 0 && note.title.trim() && note.body.trim() ? (
        <AppText color={colors.textMuted} numberOfLines={3}>
          {note.body.trim()}
        </AppText>
      ) : null}
      {progress.total > 0 ? (
        <View style={styles.progress}>
          <Icon name="checklist" size={14} color={colors.primaryDark} />
          <AppText variant="caption" weight="extrabold" color={colors.primaryDark}>
            {t('notes.progress', { done: progress.done, total: progress.total })}
          </AppText>
        </View>
      ) : null}
      <View style={styles.foot}>
        <View style={styles.meta}>
          <AppText variant="caption" color={colors.textMuted}>
            {dateLabel ? dateLabel(date) : date}
          </AppText>
          {note.photoCount > 0 ? <Icon name="image" size={14} color={colors.textMuted} /> : null}
        </View>
        {onMore ? (
          <Pressable
            ref={moreRef}
            accessibilityRole="button"
            accessibilityLabel="More"
            hitSlop={10}
            onPress={() => moreRef.current?.measureInWindow((x, y, width, height) => onMore({ x, y, width, height }))}>
            <Icon name="more" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles(({ colors, shadow }) => ({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderLeftWidth: 4,
    paddingTop: 10,
    paddingRight: 10,
    paddingBottom: 8,
    paddingLeft: 12,
    gap: 4,
    ...shadow,
  },
  pressed: { opacity: 0.7 },
  pin: { position: 'absolute', right: 10, top: 10 },
  title: { paddingRight: 18 },
  titleText: { fontSize: 15, lineHeight: 20 },
  progress: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
}));
