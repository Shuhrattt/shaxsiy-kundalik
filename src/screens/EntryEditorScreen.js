// Yozuv qo'shish va tahrirlash ekrani.
// route.params: { id } — tahrirlash; { date, mood } — yangi yozuv uchun boshlang'ich qiymatlar.

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';
import { useHeaderHeight } from '@react-navigation/elements';
import { useSQLiteContext } from 'expo-sqlite';
import Screen from '../components/Screen';
import Card from '../components/Card';
import Button from '../components/Button';
import IconButton from '../components/IconButton';
import TextField from '../components/TextField';
import MoodPicker from '../components/MoodPicker';
import DateStepper from '../components/DateStepper';
import LoadingView from '../components/LoadingView';
import {
  createEntry,
  getEntryByDate,
  getEntryById,
  isDuplicateDateError,
  updateEntry,
} from '../repositories/entryRepository';
import { CONTENT_MAX_LENGTH, hasErrors, TITLE_MAX_LENGTH, validateEntry } from '../utils/validation';
import { isValidDateKey, todayKey } from '../utils/date';
import { confirmAction, showMessage } from '../utils/alert';
import { colors, spacing } from '../theme';

const DUPLICATE_MESSAGE = 'Bu sana uchun yozuv allaqachon mavjud';

function initialFormFromParams(params) {
  const today = todayKey();
  const date = params?.date && isValidDateKey(params.date) && params.date <= today ? params.date : today;
  return {
    date,
    mood: params?.mood ?? null,
    title: '',
    content: '',
  };
}

function sameForm(a, b) {
  return a.date === b.date && a.mood === b.mood && a.title === b.title && a.content === b.content;
}

export default function EntryEditorScreen({ navigation, route }) {
  const db = useSQLiteContext();
  const entryId = route.params?.id ?? null;
  const isEdit = entryId !== null;
  // Klaviatura ochilganda ekran qisqaradi va yozilayotgan matn klaviatura ostida qolmaydi.
  const headerHeight = useHeaderHeight();
  const contentRef = useRef(null);

  const [form, setForm] = useState(() => initialFormFromParams(route.params));
  const [initialForm, setInitialForm] = useState(form);
  const [loading, setLoading] = useState(isEdit);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [conflict, setConflict] = useState(null);
  const savedRef = useRef(false);

  const isDirty = !sameForm(form, initialForm);

  // Tahrirlash rejimida mavjud yozuvni yuklaymiz.
  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    getEntryById(db, entryId)
      .then((entry) => {
        if (cancelled) return;
        if (!entry) {
          showMessage('Topilmadi', "Bu yozuv o'chirilgan bo'lishi mumkin");
          navigation.goBack();
          return;
        }
        const loaded = { date: entry.date, mood: entry.mood, title: entry.title, content: entry.content };
        setForm(loaded);
        setInitialForm(loaded);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        showMessage('Xatolik', "Yozuvni yuklab bo'lmadi");
        navigation.goBack();
      });
    return () => {
      cancelled = true;
    };
  }, [db, entryId, isEdit, navigation]);

  // Tanlangan sanada boshqa yozuv bor-yo'qligini tekshiramiz (bir kunga bitta yozuv).
  useEffect(() => {
    let cancelled = false;
    getEntryByDate(db, form.date)
      .then((existing) => {
        if (cancelled) return;
        setConflict(existing && existing.id !== entryId ? existing : null);
      })
      .catch(() => {
        if (!cancelled) setConflict(null);
      });
    return () => {
      cancelled = true;
    };
  }, [db, form.date, entryId]);

  // Saqlanmagan o'zgarishlar bo'lsa, ekrandan chiqishdan oldin so'raymiz.
  usePreventRemove(isDirty, ({ data }) => {
    if (savedRef.current) {
      navigation.dispatch(data.action);
      return;
    }
    confirmAction({
      title: "O'zgarishlar saqlanmagan",
      message: "Chiqsangiz, kiritgan matningiz yo'qoladi. Baribir chiqasizmi?",
      confirmText: 'Chiqish',
      destructive: true,
      onConfirm: () => navigation.dispatch(data.action),
    });
  });

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const save = async () => {
    if (saving) return;
    const validation = validateEntry(form, todayKey(), isEdit ? initialForm.date : null);
    if (conflict && !validation.date) validation.date = DUPLICATE_MESSAGE;
    setErrors(validation);
    if (hasErrors(validation)) return;

    setSaving(true);
    try {
      if (isEdit) {
        await updateEntry(db, entryId, form);
        savedRef.current = true;
        navigation.goBack();
      } else {
        const newId = await createEntry(db, form);
        savedRef.current = true;
        navigation.replace('EntryDetail', { id: newId });
      }
    } catch (error) {
      if (isDuplicateDateError(error)) {
        setErrors({ date: DUPLICATE_MESSAGE });
      } else {
        showMessage('Xatolik', "Yozuvni saqlab bo'lmadi. Qayta urinib ko'ring.");
      }
      setSaving(false);
    }
  };

  const saveRef = useRef(save);
  saveRef.current = save;

  useLayoutEffect(() => {
    navigation.setOptions({
      title: isEdit ? 'Tahrirlash' : 'Yangi yozuv',
      headerRight: () => (
        <IconButton icon="checkmark" color={colors.primary} label="Saqlash" onPress={() => saveRef.current()} />
      ),
    });
  }, [navigation, isEdit]);

  if (loading) return <LoadingView />;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={headerHeight}
    >
      <Screen safeBottom>
        <View style={styles.field}>
          <Text style={styles.label}>Sana</Text>
          <DateStepper value={form.date} max={todayKey()} onChange={(value) => updateField('date', value)} error={errors.date} />
          {conflict ? (
            <Card style={styles.conflict}>
              <Text style={styles.conflictText}>Bu kun uchun yozuv allaqachon bor. Bir kunga bitta yozuv saqlanadi.</Text>
              <Button
                title="Mavjud yozuvni ochish"
                variant="secondary"
                icon="open-outline"
                onPress={() => navigation.replace('EntryDetail', { id: conflict.id })}
              />
            </Card>
          ) : null}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Kayfiyatingiz</Text>
          <MoodPicker value={form.mood} onChange={(value) => updateField('mood', value)} error={errors.mood} />
        </View>

        <TextField
          label="Sarlavha (ixtiyoriy)"
          value={form.title}
          onChangeText={(value) => updateField('title', value)}
          placeholder="Masalan: Ajoyib dam olish kuni"
          maxLength={TITLE_MAX_LENGTH}
          error={errors.title}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => contentRef.current?.focus()}
        />

        <TextField
          label="Bugun nimalar bo'ldi?"
          value={form.content}
          onChangeText={(value) => updateField('content', value)}
          placeholder="Fikrlaringiz, his-tuyg'ularingiz, kun voqealari..."
          maxLength={CONTENT_MAX_LENGTH}
          error={errors.content}
          multiline
          ref={contentRef}
        />

        <Button title="Saqlash" icon="checkmark" onPress={save} loading={saving} testID="save-entry" />
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  field: {
    gap: spacing.sm,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  conflict: {
    gap: spacing.md,
    backgroundColor: colors.warningSoft,
    borderColor: colors.warning,
    shadowOpacity: 0,
    elevation: 0,
  },
  conflictText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
});
