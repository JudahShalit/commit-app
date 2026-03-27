import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CommitColors, CommitSpacing } from '@/constants/commit-theme';
import { useAuth } from '@/lib/auth';
import { CommitMode, createCommit } from '@/lib/firestore/commits';

const DURATION_OPTIONS = [30, 60, 90] as const;
const STEPS = ['Goal', 'Duration', 'Visibility', 'Mode'] as const;

function formatDateYYYYMMDD(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function dateAfterDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return formatDateYYYYMMDD(date);
}

export default function CreateCommitScreen() {
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [title, setTitle] = useState('');
  const [durationDays, setDurationDays] = useState<number>(30);
  const [customEndDate, setCustomEndDate] = useState('');
  const [isCustomDate, setIsCustomDate] = useState(false);
  const [isPublic, setIsPublic] = useState(false);
  const [mode, setMode] = useState<CommitMode>('standard');
  const [submitting, setSubmitting] = useState(false);

  const endDate = useMemo(
    () => (isCustomDate ? customEndDate.trim() : dateAfterDays(durationDays)),
    [customEndDate, durationDays, isCustomDate]
  );

  function next() {
    if (step === 0 && title.trim().length < 3) {
      Alert.alert('Add a goal', 'At least 3 characters.');
      return;
    }
    if (step === 1 && isCustomDate && !/^\d{4}-\d{2}-\d{2}$/.test(customEndDate.trim())) {
      Alert.alert('Date', 'Use YYYY-MM-DD for your end date.');
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function back() {
    setStep((s) => Math.max(s - 1, 0));
  }

  async function submit() {
    if (!user) return;
    if (title.trim().length < 3) return;
    if (isCustomDate && !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
      Alert.alert('Date', 'Use YYYY-MM-DD for your end date.');
      return;
    }
    try {
      setSubmitting(true);
      const { commitId } = await createCommit({
        title,
        durationDays,
        endDate,
        isPublic,
        mode,
        ownerId: user.uid,
      });
      router.replace(`/commit/${commitId}`);
    } catch (e: unknown) {
      Alert.alert('Create failed', e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <View style={styles.progress}>
        {STEPS.map((_, i) => (
          <View key={STEPS[i]} style={[styles.dot, i <= step && styles.dotOn]} />
        ))}
      </View>
      <Text style={styles.stepLabel}>
        Step {step + 1} of {STEPS.length} · {STEPS[step]}
      </Text>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {step === 0 ? (
          <View style={styles.block}>
            <Text style={styles.question}>What are you committing to?</Text>
            <Text style={styles.hint}>Name it like you mean it. Your group will see this every day.</Text>
            <TextInput
              placeholder="e.g. Train 5x / week until summer"
              placeholderTextColor={CommitColors.textDim}
              style={styles.input}
              value={title}
              onChangeText={setTitle}
            />
          </View>
        ) : null}

        {step === 1 ? (
          <View style={styles.block}>
            <Text style={styles.question}>How long is this commitment?</Text>
            <Text style={styles.hint}>Pick a runway — 30, 60, 90 days, or set an end date.</Text>
            <View style={styles.row}>
              {DURATION_OPTIONS.map((days) => (
                <Pressable
                  key={days}
                  onPress={() => {
                    setDurationDays(days);
                    setIsCustomDate(false);
                  }}
                  style={[styles.chip, !isCustomDate && durationDays === days && styles.chipOn]}>
                  <Text style={styles.chipText}>{days} days</Text>
                </Pressable>
              ))}
              <Pressable
                onPress={() => setIsCustomDate(true)}
                style={[styles.chip, isCustomDate && styles.chipOn]}>
                <Text style={styles.chipText}>Custom</Text>
              </Pressable>
            </View>
            {isCustomDate ? (
              <TextInput
                placeholder="End date YYYY-MM-DD"
                placeholderTextColor={CommitColors.textDim}
                style={styles.input}
                value={customEndDate}
                onChangeText={setCustomEndDate}
              />
            ) : (
              <Text style={styles.endPreview}>Ends {endDate}</Text>
            )}
          </View>
        ) : null}

        {step === 2 ? (
          <View style={styles.block}>
            <Text style={styles.question}>Who can find this group?</Text>
            <Pressable
              onPress={() => setIsPublic(false)}
              style={[styles.option, !isPublic && styles.optionOn]}>
              <Text style={styles.optionTitle}>Private</Text>
              <Text style={styles.optionBody}>Invite-only. You control who gets the link.</Text>
            </Pressable>
            <Pressable
              onPress={() => setIsPublic(true)}
              style={[styles.option, isPublic && styles.optionOn]}>
              <Text style={styles.optionTitle}>Public</Text>
              <Text style={styles.optionBody}>
                Discoverable in the app. Anyone can join until the group hits 6 people.
              </Text>
            </Pressable>
          </View>
        ) : null}

        {step === 3 ? (
          <View style={styles.block}>
            <Text style={styles.question}>What kind of pressure do you want?</Text>
            <Pressable
              onPress={() => setMode('standard')}
              style={[styles.option, mode === 'standard' && styles.optionOn]}>
              <Text style={styles.optionTitle}>Standard</Text>
              <Text style={styles.optionBody}>
                Supportive nudges. Still serious — but not brutal.
              </Text>
            </Pressable>
            <Pressable onPress={() => setMode('savage')} style={[styles.option, mode === 'savage' && styles.optionOn]}>
              <Text style={styles.optionTitle}>Savage</Text>
              <Text style={styles.optionBody}>
                Aggressive reminders, call-outs, and exposure-style pressure. Not for everyone. Your
                group should expect intensity.
              </Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        {step > 0 ? (
          <Pressable onPress={back} style={styles.secondary}>
            <Text style={styles.secondaryText}>Back</Text>
          </Pressable>
        ) : (
          <View style={styles.secondary} />
        )}
        {step < STEPS.length - 1 ? (
          <Pressable onPress={next} style={styles.primary}>
            <Text style={styles.primaryText}>Continue</Text>
          </Pressable>
        ) : (
          <Pressable disabled={submitting} onPress={submit} style={styles.primary}>
            <Text style={styles.primaryText}>{submitting ? 'Creating…' : 'Create Commit'}</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: CommitColors.background, paddingHorizontal: CommitSpacing.screenPadding },
  progress: { flexDirection: 'row', gap: 6, marginBottom: 12 },
  dot: { flex: 1, height: 4, borderRadius: 2, backgroundColor: CommitColors.border },
  dotOn: { backgroundColor: CommitColors.accent },
  stepLabel: { color: CommitColors.textDim, fontSize: 13, fontWeight: '600', marginBottom: 12 },
  scroll: { paddingBottom: 24, gap: 8 },
  block: { gap: 12 },
  question: { color: CommitColors.text, fontSize: 22, fontWeight: '800', lineHeight: 28 },
  hint: { color: CommitColors.textMuted, fontSize: 15, lineHeight: 22 },
  input: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: CommitColors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: CommitColors.text,
    backgroundColor: CommitColors.backgroundElevated,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: CommitColors.border,
    backgroundColor: CommitColors.backgroundElevated,
  },
  chipOn: { borderColor: CommitColors.accent, backgroundColor: CommitColors.accentMuted },
  chipText: { color: CommitColors.text, fontWeight: '700', fontSize: 14 },
  endPreview: { color: CommitColors.textMuted, fontSize: 15 },
  option: {
    padding: 14,
    borderRadius: CommitSpacing.cardRadius,
    borderWidth: 1,
    borderColor: CommitColors.border,
    backgroundColor: CommitColors.backgroundElevated,
    gap: 6,
  },
  optionOn: { borderColor: CommitColors.accent, backgroundColor: CommitColors.accentMuted },
  optionTitle: { color: CommitColors.text, fontSize: 17, fontWeight: '800' },
  optionBody: { color: CommitColors.textMuted, fontSize: 14, lineHeight: 20 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: CommitColors.border,
  },
  secondary: { flex: 1, paddingVertical: 14, alignItems: 'center' },
  secondaryText: { color: CommitColors.textMuted, fontWeight: '700', fontSize: 16 },
  primary: {
    flex: 2,
    backgroundColor: CommitColors.accent,
    borderRadius: CommitSpacing.buttonRadius,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryText: { color: CommitColors.text, fontWeight: '800', fontSize: 16 },
});
