import { color, font, shape, spacing } from '@ionie/ui-tokens';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '@/components/Button';
import { BeeMascot } from './BeeMascot';

const MAX_TASK_LENGTH = 120;

/**
 * B4 Today's focus screen (FR4, Days 4–17 only):
 * One-line most important task, or skip (which triggers P4 UndoToast on Home
 * and holds the insert-only POST /api/me/tasks until the toast expires).
 */
export function TodayTaskScreen({
  initialTitle,
  onBack,
  onSaveTask,
  onSkipTask,
}: {
  initialTitle?: string | null;
  onBack: () => void;
  onSaveTask: (title: string) => void;
  onSkipTask: () => void;
}) {
  const [title, setTitle] = useState(initialTitle ?? '');
  const trimmed = title.trim();

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
      <View style={styles.topBar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to Today" onPress={onBack} style={styles.backButton}>
          <Text accessibilityElementsHidden style={styles.backText}>‹</Text>
        </Pressable>
        <Text accessibilityRole="header" style={styles.screenTitle}>Today&apos;s focus</Text>
        <View style={styles.topBarSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.beeHeader}>
          <BeeMascot size={78} energyLevel={6} />
          <View style={styles.bubble}>
            <Text style={styles.bubbleText}>What is your main task today?</Text>
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>One line is enough</Text>
          <TextInput
            accessibilityLabel="Today's main task"
            placeholder="e.g. Finish campaign draft"
            placeholderTextColor={color.regolith}
            value={title}
            onChangeText={setTitle}
            maxLength={MAX_TASK_LENGTH}
            returnKeyType="done"
            onSubmitEditing={() => {
              if (trimmed.length > 0) onSaveTask(trimmed);
            }}
            style={styles.input}
          />
          <Text style={styles.counter}>
            {trimmed.length}/{MAX_TASK_LENGTH}
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label="See focus slot"
          accent="sodium"
          disabled={trimmed.length === 0}
          onPress={() => onSaveTask(trimmed)}
        />
        <Button label="Skip for today" variant="secondary" onPress={onSkipTask} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: color.cosmicLatte,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenX,
    paddingVertical: 10,
  },
  backButton: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: 22,
    borderCurve: 'continuous',
    backgroundColor: color.white,
    borderWidth: 1.5,
    borderColor: color.stardust,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontFamily: font.displayBold,
    fontSize: 26,
    lineHeight: 28,
    color: color.carbon,
    marginTop: -2,
  },
  screenTitle: {
    fontFamily: font.displayBold,
    fontSize: 20,
    lineHeight: 26,
    color: color.carbon,
  },
  topBarSpacer: {
    width: 44,
  },
  content: {
    padding: spacing.screenX,
    gap: 24,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  beeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bubble: {
    flex: 1,
    backgroundColor: color.white,
    borderWidth: 2,
    borderColor: color.stardust,
    borderRadius: shape.radius,
    borderCurve: 'continuous',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  bubbleText: {
    fontFamily: font.textBold,
    fontSize: 17,
    lineHeight: 23,
    color: color.carbon,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontFamily: font.textBold,
    fontSize: 15,
    color: color.carbon,
  },
  input: {
    minHeight: 54,
    backgroundColor: color.white,
    borderRadius: shape.optionRadius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: color.stardust,
    paddingHorizontal: spacing.screenX,
    paddingVertical: 14,
    fontFamily: font.text,
    fontSize: 17,
    color: color.carbon,
  },
  counter: {
    alignSelf: 'flex-end',
    fontFamily: font.text,
    fontSize: 13,
    color: color.regolith,
    fontVariant: ['tabular-nums'],
  },
  footer: {
    borderTopWidth: 2,
    borderTopColor: color.stardust,
    paddingHorizontal: spacing.screenX,
    paddingTop: spacing.footerPadding,
    paddingBottom: 96,
    gap: spacing.gap,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
});
