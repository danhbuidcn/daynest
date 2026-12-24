import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/AppText';
import { useTheme } from '@/theme';

export type ReceiptErrorKind = 'unread' | 'noTotal';

// Red line under the Amount field (mockups C1, C2). The amount stays as it was.
export function ReceiptError({ kind }: { kind: ReceiptErrorKind | null }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  if (!kind) return null;
  return (
    <AppText variant="caption" color={colors.error} style={{ marginTop: 8, paddingHorizontal: 12 }} accessibilityRole="alert">
      {t(`receipt.${kind}`)}
    </AppText>
  );
}
