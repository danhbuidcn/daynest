import { TextInput, View } from 'react-native';

import { backspaceAmount, hasTail, THOUSAND_TAIL, typeAmount, typedPart, type AmountField } from '@/lib/thousandInput';
import { makeStyles, radius, space, useTheme } from '@/theme';
import { AppText } from './AppText';

type Props = {
  value: AmountField;
  onChange: (next: AmountField) => void;
  label: string;
  autoFocus?: boolean;
  income?: boolean;
  voiced?: boolean;
};

// Big centered amount box: the user types "35", a dim ".000" stays after it.
export function AmountInput({ value, onChange, label, autoFocus, income, voiced }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <View style={[styles.box, voiced && styles.voiced]}>
      <TextInput
        value={typedPart(value)}
        onChangeText={(text) => onChange(typeAmount(value, text))}
        onKeyPress={(e) => {
          if (e.nativeEvent.key === 'Backspace') onChange(backspaceAmount(value));
        }}
        keyboardType="number-pad"
        autoFocus={autoFocus}
        placeholder="0"
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={label}
        style={[styles.input, income && styles.income]}
      />
      {hasTail(value) ? (
        <AppText variant="title" color={colors.textMuted} style={styles.tail}>
          {THOUSAND_TAIL}
        </AppText>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors, type }) => ({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 120,
    paddingHorizontal: space.sm,
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
  },
  input: { ...type.title, color: colors.text, textAlign: 'right', minWidth: 24, paddingHorizontal: 0, paddingBottom: 6 },
  tail: { paddingBottom: 6 },
  income: { color: colors.primaryDark },
  voiced: { backgroundColor: colors.primarySoft, borderRadius: radius.icon },
}));
