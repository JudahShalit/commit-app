import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import {
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

const CATEGORIES = [
  {
    id: 'fitness',
    label: 'FITNESS',
    color: '#FF6B35',
    goals: [
      { id: 'sixpack', title: 'Get a six pack', emoji: '💪' },
      { id: 'lose-weight', title: 'Lose weight', emoji: '⚖️' },
      { id: 'gym', title: 'Go to the gym consistently', emoji: '🏋️' },
      { id: 'workout', title: 'Work out every day', emoji: '🔥' },
    ],
  },
  {
    id: 'quit',
    label: 'QUIT SOMETHING',
    color: '#A855F7',
    goals: [
      { id: 'quit-nicotine', title: 'Quit nicotine', emoji: '🚭' },
      { id: 'quit-alcohol', title: 'Quit alcohol', emoji: '🍺' },
      { id: 'quit-junkfood', title: 'Quit junk food', emoji: '🍔' },
      { id: 'quit-caffeine', title: 'Quit caffeine', emoji: '☕' },
    ],
  },
  {
    id: 'health',
    label: 'HEALTH',
    color: '#10B981',
    goals: [
      { id: 'drink-water', title: 'Drink more water', emoji: '💧' },
      { id: 'sleep', title: 'Sleep more', emoji: '😴' },
      { id: 'meditate', title: 'Meditate daily', emoji: '🧘' },
      { id: 'healthy-things', title: 'Do 3 healthy things every day', emoji: '✨' },
    ],
  },
  {
    id: 'productivity',
    label: 'PRODUCTIVITY',
    color: '#F59E0B',
    goals: [
      { id: 'wake-early', title: 'Wake up early consistently', emoji: '🌅' },
      { id: 'read', title: 'Read a book', emoji: '📚' },
      { id: 'screen-time', title: 'Cut down on screen time', emoji: '📱' },
      { id: 'journal', title: 'Journal daily', emoji: '✍️' },
      { id: 'language', title: 'Learn a language', emoji: '🗣️' },
      { id: 'save-money', title: 'Save money', emoji: '💰' },
    ],
  },
];

export default function GoalScreen() {
  const [customGoal, setCustomGoal] = useState('');
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);

  const handleSelectGoal = (goalTitle: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedGoal(goalTitle);
    setCustomGoal('');
  };

  const handleContinue = () => {
    const goalToUse = customGoal.trim() || selectedGoal;
    if (!goalToUse) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    router.push({
      pathname: '/(onboarding)/commit-intro',
      params: { goal: goalToUse },
    });
  };

  const hasGoal = customGoal.trim().length > 0 || selectedGoal;

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#08080C', '#0F0A14', '#08080C']}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.flex}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.flex}>
              {/* Header */}
              <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
                <Pressable onPress={() => router.back()} hitSlop={16} style={styles.backButton}>
                  <Ionicons name="chevron-back" size={24} color="rgba(255,255,255,0.6)" />
                </Pressable>
              </Animated.View>

              {/* Title */}
              <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.titleSection}>
                <Text style={styles.title}>What do you want to achieve?</Text>
                <Text style={styles.subtitle}>Pick a goal or write your own</Text>
              </Animated.View>

              {/* Custom Input */}
              <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.inputSection}>
                <View style={[styles.inputWrapper, customGoal.length > 0 && styles.inputWrapperActive]}>
                  <TextInput
                    style={styles.input}
                    placeholder="Type your goal..."
                    placeholderTextColor="rgba(255,255,255,0.3)"
                    value={customGoal}
                    onChangeText={(text) => {
                      setCustomGoal(text);
                      if (text.trim()) setSelectedGoal(null);
                    }}
                    returnKeyType="done"
                    onSubmitEditing={Keyboard.dismiss}
                  />
                  {customGoal.length > 0 && (
                    <Pressable onPress={() => setCustomGoal('')} style={styles.clearButton}>
                      <Ionicons name="close-circle" size={20} color="rgba(255,255,255,0.4)" />
                    </Pressable>
                  )}
                </View>
              </Animated.View>

              {/* Divider */}
              <Animated.View entering={FadeInDown.delay(250).duration(400)} style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or pick one</Text>
                <View style={styles.dividerLine} />
              </Animated.View>

              {/* Goals */}
              <ScrollView
                style={styles.goalsScroll}
                contentContainerStyle={styles.goalsContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {CATEGORIES.map((category, catIndex) => (
                  <Animated.View
                    key={category.id}
                    entering={FadeInDown.delay(300 + catIndex * 50).duration(400)}
                    style={styles.categorySection}
                  >
                    <Text style={[styles.categoryLabel, { color: category.color }]}>
                      {category.label}
                    </Text>
                    <View style={styles.goalsRow}>
                      {category.goals.map((goal) => {
                        const isSelected = selectedGoal === goal.title && !customGoal.trim();
                        return (
                          <TouchableOpacity
                            key={goal.id}
                            style={[
                              styles.goalChip,
                              isSelected && {
                                backgroundColor: category.color + '20',
                                borderColor: category.color,
                              },
                            ]}
                            onPress={() => handleSelectGoal(goal.title)}
                            activeOpacity={0.7}
                          >
                            <Text style={styles.goalEmoji}>{goal.emoji}</Text>
                            <Text
                              style={[
                                styles.goalText,
                                isSelected && { color: '#FFFFFF' },
                              ]}
                            >
                              {goal.title}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </Animated.View>
                ))}
                <View style={{ height: 120 }} />
              </ScrollView>

              {/* Bottom CTA */}
              <View style={styles.bottom}>
                <Pressable onPress={handleContinue} disabled={!hasGoal}>
                  <LinearGradient
                    colors={hasGoal ? ['#A855F7', '#9333EA'] : ['#2A2A35', '#2A2A35']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.continueButton}
                  >
                    <Text style={[styles.continueText, !hasGoal && styles.continueTextDisabled]}>
                      Continue
                    </Text>
                    <Ionicons
                      name="arrow-forward"
                      size={20}
                      color={hasGoal ? '#FFF' : 'rgba(255,255,255,0.3)'}
                    />
                  </LinearGradient>
                </Pressable>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#08080C',
  },
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleSection: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.6)',
  },
  inputSection: {
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  inputWrapperActive: {
    borderColor: '#A855F7',
  },
  input: {
    flex: 1,
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontSize: 16,
    color: '#FFFFFF',
  },
  clearButton: {
    paddingHorizontal: 14,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  dividerText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.4)',
    marginHorizontal: 16,
  },
  goalsScroll: {
    flex: 1,
  },
  goalsContent: {
    paddingHorizontal: 24,
  },
  categorySection: {
    marginBottom: 24,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 12,
  },
  goalsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  goalChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.08)',
    gap: 8,
  },
  goalEmoji: {
    fontSize: 18,
  },
  goalText: {
    fontSize: 15,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.8)',
  },
  bottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingBottom: 34,
    paddingTop: 16,
    backgroundColor: '#08080C',
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
    gap: 10,
  },
  continueText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  continueTextDisabled: {
    color: 'rgba(255,255,255,0.3)',
  },
});