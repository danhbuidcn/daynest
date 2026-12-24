import { useQueryClient } from '@tanstack/react-query';
import * as Crypto from 'expo-crypto';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, TextInput, View } from 'react-native';

import { AmountInput } from '@/components/AmountInput';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { ChoiceDialog } from '@/components/Dialog';
import { FormScreen } from '@/components/FormScreen';
import { Icon, type IconName } from '@/components/Icon';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/features/auth/AuthProvider';
import { useUndoableDelete } from '@/features/cache/useUndoableDelete';
import { ConflictError, ForbiddenError } from '@/features/events/api';
import { ConflictDialog } from '@/features/events/OccurrenceDialogs';
import * as api from '@/features/expenses/api';
import * as recurrenceApi from '@/features/expenses/recurrenceApi';
import { categoryName, type Expense, type ExpenseKind } from '@/features/expenses/expense';
import { KindSwitch } from '@/features/expenses/KindSwitch';
import { CategoryIcon } from '@/features/expenses/ExpenseSummary';
import { ExpenseCategoryPicker } from '@/features/expenses/ExpenseCategoryPicker';
import { MiniCalendarPicker } from '@/features/expenses/MiniCalendarPicker';
import { EXPENSES_KEY, hideExpense, useExpenseCategories, useExpenseWrites, useExpensesInRange } from '@/features/expenses/useExpenses';
import { PhotoField } from '@/features/attachments/PhotoField';
import { usePhotoDraft } from '@/features/attachments/usePhotoDraft';
import { PickTotalDialog } from '@/features/receipt/PickTotalDialog';
import { ReadingDialog } from '@/features/receipt/ReadingDialog';
import { ReceiptButton } from '@/features/receipt/ReceiptButton';
import { ReceiptError, type ReceiptErrorKind } from '@/features/receipt/ReceiptError';
import { readReceipt, type ReceiptReading } from '@/features/receipt/readReceipt';
import { useVoice } from '@/features/voice/useVoice';
import { voiceSupported } from '@/features/voice/useVoiceInput';
import type { CompressedPhoto } from '@/features/attachments/pick';
import { useErrorToast } from '@/features/network/useErrorToast';
import { useOnline } from '@/features/network/useOnline';
import { isoDate, parseIsoDate, weekdayOf } from '@/lib/calendar/monthGrid';
import { todayIn } from '@/lib/calendar/timeZone';
import { success } from '@/lib/haptics';
import { NOTE_MAX, relativeDay } from '@/lib/expenses';
import { amountFieldOf, amountOf, emptyAmountField, type AmountField } from '@/lib/thousandInput';
import { anchorOf, nextDueDate, type Frequency } from '@/lib/expenses/recurrence';
import type { SolarDate } from '@/lib/lunar';
import { DEFAULT_LIMITS } from '@/lib/attachments';
import { parseSpokenExpense } from '@/lib/spokenAmount';
import { applySpoken, type VoiceField } from '@/lib/voice';
import { makeStyles, radius, space, useTheme } from '@/theme';

// The expense is saved but some photos did not upload: the form stays open so the user can retry.
class PhotoUploadError extends Error {}

const NO_DATE = { year: 1900, month: 1, day: 1 };

type FormState = { amount: AmountField; categoryId: string | null; spentOn: SolarDate; note: string; kind: ExpenseKind };

// S4 màn 7, 8 — create: `?date=YYYY-MM-DD` (default today) · edit: `?id=…&date=<spent_on>`.
export default function ExpenseFormScreen() {
  const { settings } = useAuth();
  const params = useLocalSearchParams<{ id?: string; date?: string; repeat?: string; category?: string; kind?: string }>();
  const isEdit = !!params.id;
  const range = useMemo(() => {
    const d = params.date ? parseIsoDate(params.date) : NO_DATE;
    return { from: d, to: d };
  }, [params.date]);

  const loaded = useExpensesInRange(range, isEdit);
  const expense = isEdit ? loaded.data?.find((e) => e.id === params.id) : undefined;
  const categories = useExpenseCategories().data;

  const initial = useMemo<FormState | null>(() => {
    if (isEdit) {
      return expense
        ? { amount: amountFieldOf(expense.amount), categoryId: expense.categoryId, spentOn: parseIsoDate(expense.spentOn), note: expense.note, kind: expense.kind }
        : null;
    }
    if (!categories) return null;
    const categoryId = categories.some((c) => c.id === params.category) ? params.category! : null;
    return { amount: emptyAmountField, categoryId, spentOn: params.date ? range.from : todayIn(settings.timeZone), note: '', kind: params.kind === 'income' ? 'income' : 'expense' };
  }, [isEdit, expense, categories, params.date, params.category, params.kind, range, settings.timeZone]);

  if (!initial) return null;
  return <ExpenseForm key={params.id ?? 'create'} initial={initial} expense={expense} initialRepeat={params.repeat === 'monthly' ? 'monthly' : 'none'} />;
}

function ExpenseForm({ initial, expense, initialRepeat }: { initial: FormState; expense?: Expense; initialRepeat: Frequency | 'none' }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const { t } = useTranslation();
  const router = useRouter();
  const toast = useToast();
  const queryClient = useQueryClient();
  const { settings, recheckSession } = useAuth();
  const { canWrite } = useOnline();
  const failed = useErrorToast();
  const categories = useExpenseCategories().data ?? [];
  const { save, remove } = useExpenseWrites();
  const undoable = useUndoableDelete();
  const [newId] = useState(() => Crypto.randomUUID());
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [pickCategory, setPickCategory] = useState(false);
  const [pickDate, setPickDate] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [repeat, setRepeat] = useState<Frequency | 'none'>(initialRepeat);
  const [pickRepeat, setPickRepeat] = useState(false);
  const [written, setWritten] = useState(false);
  // Fields the voice filled (accent border) and the note line under the card (spec S9 §4.2, §5).
  const [voiced, setVoiced] = useState<ReadonlySet<VoiceField>>(new Set());
  const [voiceNote, setVoiceNote] = useState<'filled' | 'noAmount' | null>(null);
  // Receipt scan: the photo being read (dialog), the amounts to choose from, and the notes under the amount.
  const [reading, setReading] = useState<CompressedPhoto | null>(null);
  const [askTotal, setAskTotal] = useState<number[] | null>(null);
  const [receiptError, setReceiptError] = useState<ReceiptErrorKind | null>(null);
  const [receiptNote, setReceiptNote] = useState(false);
  const [dateEdited, setDateEdited] = useState(!!expense);
  const readId = useRef(0);
  const draft = usePhotoDraft({ kind: 'expense', id: expense?.id ?? newId }, DEFAULT_LIMITS.expense, !!expense);
  // A repeating new expense becomes a rule: its generated rows get no photos.
  const photosAllowed = !!expense || repeat === 'none';

  const today = todayIn(settings.timeZone);
  const offline = !canWrite;
  const amount = amountOf(form.amount);
  const canSave = amount !== null && form.categoryId !== null && !busy && !offline;
  const category = categories.find((c) => c.id === form.categoryId);

  const typed = (field: VoiceField) => {
    if (!voiced.has(field)) return;
    const next = new Set(voiced);
    next.delete(field);
    setVoiced(next);
  };

  const onSpoken = (text: string) => {
    const named = categories.map((c) => ({ id: c.id, name: categoryName(t, c) }));
    const spoken = parseSpokenExpense(text, named);
    const { patch, filled } = applySpoken({ ...form, amount: form.amount.amount }, voiced, spoken);
    const { amount: spokenAmount, ...rest } = patch;
    setForm({ ...form, ...rest, ...(spokenAmount === undefined ? {} : { amount: { amount: spokenAmount, exact: false } }) });
    setVoiced(new Set([...voiced, ...filled]));
    setVoiceNote(spoken.amount === null ? 'noAmount' : 'filled');
  };
  const applyReceipt = (r: ReceiptReading) => {
    const { patch, filled } = applySpoken(
      { ...form, amount: form.amount.amount, dateEdited },
      voiced,
      { amount: r.amount, note: r.store ?? '', categoryId: r.categoryId, date: r.date },
    );
    const { amount: spokenAmount, date, ...rest } = patch;
    setForm({
      ...form,
      ...rest,
      ...(spokenAmount === undefined ? {} : { amount: amountFieldOf(r.amount!) }),
      ...(date === undefined ? {} : { spentOn: parseIsoDate(date) }),
    });
    setVoiced(new Set([...voiced, ...filled]));
    setReceiptNote(filled.length > 0);
  };

  // Photo -> read on the device -> fill the empty fields. Nothing is saved; the user checks and saves.
  const onReceiptPhoto = async (photo: CompressedPhoto) => {
    const id = ++readId.current;
    draft.add([photo]);
    setReceiptError(null);
    setReceiptNote(false);
    setReading(photo);
    try {
      const r = await readReceipt(photo.uri, categories.map((c) => ({ id: c.id, name: categoryName(t, c) })), new Date());
      if (id !== readId.current) return; // cancelled
      setReading(null);
      if (!r) return setReceiptError('unread');
      if (r.amount === null && r.ask.length === 0) setReceiptError('noTotal');
      if (r.ask.length > 0) setAskTotal(r.ask);
      applyReceipt(r);
    } catch {
      if (id !== readId.current) return;
      setReading(null);
      setReceiptError('unread');
    }
  };
  const cancelReading = () => {
    readId.current += 1;
    setReading(null);
  };
  const pickTotal = (chosen: number | null) => {
    setAskTotal(null);
    if (chosen === null) setReceiptError('noTotal');
    else if (form.amount.amount === '' || voiced.has('amount')) {
      setForm((f) => ({ ...f, amount: amountFieldOf(chosen) }));
      setVoiced((v) => new Set([...v, 'amount']));
    }
  };
  const voice = useVoice({ onText: onSpoken, example: t('voice.example') });

  const input = (): api.ExpenseInput => ({
    categoryId: form.categoryId!,
    amount: amount!,
    spentOn: isoDate(form.spentOn),
    note: form.note.trim(),
    kind: form.kind,
  });

  // Save errors keep the form open (spec §5); a conflict asks "Tải bản mới / Ghi đè".
  const run = async (write: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await write();
      success();
      toast(t(done));
      router.back();
    } catch (e) {
      if (e instanceof PhotoUploadError) toast(t('attachments.retryToast', { count: e.message }), 'error');
      else if (e instanceof ConflictError) setConflict(true);
      else if (e instanceof ForbiddenError) await recheckSession();
      else failed('expenses.form.saveFailed')(e);
    } finally {
      setBusy(false);
    }
  };

  // A repeating expense becomes a rule; the DB function then writes what is already due (the first
  // one when the start date is today or earlier), so no plain expense is saved next to it.
  const saveRule = async (frequency: Frequency, nextOn: SolarDate = form.spentOn) => {
    await recurrenceApi.createRecurrence(newId, {
      categoryId: form.categoryId!,
      amount: amount!,
      note: form.note.trim(),
      kind: form.kind,
      frequency,
      anchorDay: anchorOf(frequency, form.spentOn),
      nextOn: isoDate(nextOn),
    });
    await recurrenceApi.generateDue(isoDate(today));
    await queryClient.invalidateQueries({ queryKey: [EXPENSES_KEY] });
  };

  const onSave = () =>
    void run(async () => {
      if (!written) {
        if (!expense && repeat !== 'none') {
          await saveRule(repeat);
          return;
        }
        await save.mutateAsync({ id: expense?.id ?? newId, updatedAt: expense?.updatedAt, input: input() });
        // Editing a plain expense: it stays as it is and the rule continues from the next period.
        if (expense && repeat !== 'none') await saveRule(repeat, nextDueDate(repeat, anchorOf(repeat, form.spentOn), form.spentOn));
        setWritten(true);
      }
      // Photos go up after the row exists (the DB checks the owner). Failures keep the form open.
      if (photosAllowed && draft.hasChanges) {
        const failed = await draft.commit();
        if (failed > 0) throw new PhotoUploadError(String(failed));
      }
    }, 'expenses.form.saved');

  // Gone at once with "Hoàn tác"; the write goes out when the undo window ends (spec S6 §5).
  const onDelete = () => {
    if (!expense) return;
    undoable({
      hide: () => hideExpense(queryClient, expense.id),
      commit: () => remove.mutateAsync(expense.id),
      onError: (e) => (e instanceof ForbiddenError ? void recheckSession() : failed('expenses.form.deleteFailed')(e)),
    });
    router.back();
  };

  const overwrite = () => {
    setConflict(false);
    void run(async () => {
      const fresh = await api.fetchExpense(expense!.id);
      // Deleted on the other device meanwhile: nothing left to overwrite.
      if (!fresh) throw new Error('gone');
      await save.mutateAsync({ id: fresh.id, updatedAt: fresh.updatedAt, input: input() });
    }, 'expenses.form.saved');
  };

  const dateLabel = () => {
    const rel = relativeDay(form.spentOn, today);
    const d = form.spentOn;
    const text = `${t(`calendar.weekdays.${weekdayOf(d)}`)} ${d.day}/${d.month}/${d.year}`;
    return rel ? `${t(`expenses.form.${rel}`)}, ${text}` : text;
  };

  return (
    <FormScreen
      title={t(form.kind === 'income' ? (expense ? 'expenses.form.editIncomeTitle' : 'expenses.form.addIncomeTitle') : expense ? 'expenses.form.editTitle' : 'expenses.form.addTitle')}
      onBack={() => router.back()}
      footer={
        <View style={styles.footer}>
          {expense ? (
            <Button
              label={t('expenses.form.delete')}
              variant="dangerSoft"
              icon={<Icon name="trash" size={20} color={colors.error} />}
              onPress={onDelete}
              disabled={busy || offline}
            />
          ) : null}
          <Button label={t('expenses.form.save')} onPress={onSave} disabled={!canSave} />
        </View>
      }>
      <KindSwitch value={form.kind} onChange={(kind) => setForm({ ...form, kind })} />
      <View style={styles.amountBox}>
        <AppText variant="caption" color={colors.textMuted}>
          {t('expenses.form.amount')}
        </AppText>
        <AmountInput
          value={form.amount}
          onChange={(next) => {
            typed('amount');
            setForm({ ...form, amount: next });
          }}
          autoFocus={!expense}
          label={t('expenses.form.amount')}
          income={form.kind === 'income'}
          voiced={voiced.has('amount')}
        />
        {voiceSupported() ? (
          <Pressable accessibilityRole="button" accessibilityLabel={t('voice.button')} onPress={voice.open} hitSlop={8} style={styles.mic}>
            <Icon name="mic" size={22} color={colors.primaryDark} />
          </Pressable>
        ) : null}
      </View>
      <ReceiptButton slots={draft.slots} limit={DEFAULT_LIMITS.expense} onPhoto={(p) => void onReceiptPhoto(p)} />
      <ReceiptError kind={receiptError} />
      {receiptNote ? (
        <AppText variant="caption" color={colors.primaryDark} style={styles.center}>
          {t('receipt.filled')}
        </AppText>
      ) : null}
      {voiceNote ? (
        <AppText variant="caption" color={voiceNote === 'noAmount' ? colors.error : colors.primaryDark} style={styles.center}>
          {t(voiceNote === 'noAmount' ? 'voice.noAmount' : 'voice.filled')}
        </AppText>
      ) : null}

      <View style={styles.card}>
        <Pressable accessibilityRole="button" onPress={() => setPickCategory(true)} style={[styles.row, voiced.has('category') && styles.voicedRow]}>
          <CategoryIcon category={category} size={24} />
          <AppText numberOfLines={1} color={category ? undefined : colors.textMuted} style={styles.grow}>
            {category ? categoryName(t, category) : t('expenses.form.pickCategory')}
          </AppText>
          <Icon name="chevron" size={18} color={colors.textMuted} />
        </Pressable>
        <Row icon="calendar" highlight={voiced.has('date')} onPress={() => setPickDate(true)}>
          <AppText numberOfLines={1} style={styles.grow}>
            {dateLabel()}
          </AppText>
          <Icon name="chevron" size={18} color={colors.textMuted} />
        </Row>
        {expense?.recurrenceId ? null : (
          <Row icon="repeat" onPress={() => setPickRepeat(true)}>
            <AppText numberOfLines={1} style={styles.grow}>
              {t('expenses.form.repeat')}: {t(`expenses.form.repeatOptions.${repeat}`)}
            </AppText>
            <Icon name="chevron" size={18} color={colors.textMuted} />
          </Row>
        )}
        <Row icon="note" highlight={voiced.has('note')}>
          <TextInput
            value={form.note}
            onChangeText={(note) => {
              typed('note');
              setForm({ ...form, note });
            }}
            maxLength={NOTE_MAX}
            placeholder={t('expenses.form.notePlaceholder')}
            placeholderTextColor={colors.textMuted}
            style={[styles.grow, styles.noteInput]}
          />
        </Row>
        {photosAllowed ? (
          <View style={styles.divider}>
            <PhotoField draft={draft} limit={DEFAULT_LIMITS.expense} onRetry={onSave} />
          </View>
        ) : null}
      </View>

      <ExpenseCategoryPicker
        visible={pickCategory}
        selected={form.categoryId}
        onSelect={(categoryId) => {
          typed('category');
          setForm({ ...form, categoryId });
          setPickCategory(false);
        }}
        onClose={() => setPickCategory(false)}
      />
      <MiniCalendarPicker
        visible={pickDate}
        mode="day"
        selected={form.spentOn}
        weekStart={settings.weekStart}
        currentLabel={t('expenses.current.day')}
        onSelect={(spentOn) => {
          typed('date');
          setDateEdited(true);
          setForm({ ...form, spentOn });
          setPickDate(false);
        }}
        onCurrent={() => {
          typed('date');
          setDateEdited(true);
          setForm({ ...form, spentOn: todayIn(settings.timeZone) });
          setPickDate(false);
        }}
        onClose={() => setPickDate(false)}
      />
      <ReadingDialog visible={reading !== null} photoUri={reading?.thumbUri} onCancel={cancelReading} />
      <PickTotalDialog
        visible={askTotal !== null}
        options={(askTotal ?? []).map((amount) => ({ amount, label: '' }))}
        onPick={pickTotal}
        onManual={() => pickTotal(null)}
      />
      <ChoiceDialog
        visible={pickRepeat}
        title={t('expenses.form.repeat')}
        options={(['none', 'weekly', 'monthly'] as const).map((value) => ({ value, label: t(`expenses.form.repeatOptions.${value}`) }))}
        selected={repeat}
        onSelect={(value) => {
          setRepeat(value);
          setPickRepeat(false);
        }}
        onClose={() => setPickRepeat(false)}
      />
      {voice.dialogs}
      <ConflictDialog
        visible={conflict}
        onReload={() => {
          setConflict(false);
          void queryClient.invalidateQueries({ queryKey: [EXPENSES_KEY] });
          router.back();
        }}
        onOverwrite={overwrite}
      />
    </FormScreen>
  );
}

function Row({ icon, onPress, highlight, children }: { icon: IconName; onPress?: () => void; highlight?: boolean; children: ReactNode }) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <Pressable accessibilityRole={onPress ? 'button' : undefined} disabled={!onPress} onPress={onPress} style={[styles.row, styles.divider, highlight && styles.voicedRow]}>
      <Icon name={icon} size={22} color={colors.primaryDark} />
      {children}
    </Pressable>
  );
}

const useStyles = makeStyles(({ colors, shadow, type }) => ({
  footer: { gap: 10 },
  center: { textAlign: 'center' },
  amountBox: { alignItems: 'center', paddingTop: space.sm, gap: 6 },
  voicedRow: { backgroundColor: colors.primarySoft, marginHorizontal: -space.sm, paddingHorizontal: space.sm, borderRadius: radius.icon },
  mic: { position: 'absolute', right: space.lg, top: space.sm, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft },
  card: { backgroundColor: colors.surface, borderRadius: radius.card, paddingVertical: space.xs, paddingHorizontal: space.lg, ...shadow },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.md },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  grow: { flex: 1, minWidth: 0 },
  noteInput: { ...type.body, color: colors.text, paddingVertical: space.sm },
}));
