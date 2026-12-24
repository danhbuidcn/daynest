import { useTranslation } from 'react-i18next';
import { Pressable } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { DialogShell } from '@/components/Dialog';
import { Icon } from '@/components/Icon';
import { formatVnd } from '@/lib/expenses';
import { makeStyles, radius, space, useTheme } from '@/theme';

export type TotalOption = { amount: number; label: string };

// "Which amount is the total?" box (mockups B4–B5): up to 3 candidates, largest first.
export function PickTotalDialog({
  visible,
  options,
  onPick,
  onManual,
}: {
  visible: boolean;
  options: TotalOption[];
  onPick: (amount: number) => void;
  onManual: () => void;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <DialogShell visible={visible} onClose={onManual} compact>
      <AppText variant="heading" style={styles.center}>
        {t('receipt.whichTotal')}
      </AppText>
      {options.slice(0, 3).map((o) => (
        <Pressable key={`${o.amount}-${o.label}`} accessibilityRole="button" onPress={() => onPick(o.amount)} style={styles.row}>
          <AppText variant="heading">{formatVnd(o.amount)}</AppText>
          <AppText variant="caption" color={colors.textMuted} numberOfLines={1} style={styles.label}>
            {o.label || t('receipt.noLabel')}
          </AppText>
          <Icon name="chevron" size={18} color={colors.textMuted} />
        </Pressable>
      ))}
      <Button label={t('receipt.manual')} variant="secondary" onPress={onManual} style={styles.manual} />
    </DialogShell>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  center: { textAlign: 'center', marginBottom: space.md },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingLeft: space.lg, paddingRight: space.md, marginBottom: space.sm, borderRadius: radius.button, backgroundColor: colors.bg },
  label: { flex: 1, textAlign: 'right' },
  manual: { marginTop: space.sm },
}));
