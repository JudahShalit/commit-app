import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

interface SlideData {
  id: string;
  type: 'info' | 'question';
  tag: string;
  title: string;
  subtitle?: string;
  body?: string;
  highlight?: string;
  bullets?: { icon: string; text: string }[];
  options?: string[];
  allowCustom?: boolean;
}

const SLIDES: SlideData[] = [
  {
    id: 'proof',
    type: 'info',
    tag: 'THE SCIENCE',
    title: 'This is possible.',
    highlight: '30 days',
    body: 'Research shows it takes 21-30 days to break a food habit. After that, cravings drop by up to 90%.',
    subtitle: '— European Journal of Social Psychology',
  },
  {
    id: 'journey',
    type: 'info',
    tag: 'YOUR JOURNEY',
    title: '4 weeks to freedom',
    bullets: [
      { icon: '1', text: 'DETOX — Survive the hardest part' },
      { icon: '2', text: 'ROUTINE — Build systems that stick' },
      { icon: '3', text: 'LEVEL UP — Handle any situation' },
      { icon: '4', text: 'LOCK IN — This is who you are now' },
    ],
  },
  {
    id: 'how',
    type: 'info',
    tag: 'HOW IT WORKS',
    title: 'Daily accountability',
    bullets: [
      { icon: '📸', text: 'Log your meals with photos' },
      { icon: '👀', text: 'Your crew sees everything' },
      { icon: '🔥', text: 'They react and keep you honest' },
      { icon: '📣', text: 'Slip up? They\'ll call you out' },
    ],
  },
  {
    id: 'modes',
    type: 'info',
    tag: 'YOUR CHOICE',
    title: 'Pick your intensity',
    bullets: [
      { icon: '😊', text: 'NORMAL — Supportive nudges, encouragement' },
      { icon: '😈', text: 'SAVAGE — Brutal callouts, no mercy' },
    ],
  },
  {
    id: 'struggle',
    type: 'info',
    tag: 'WHEN IT GETS HARD',
    title: 'We\'ve got you',
    body: 'Hit the "I want to give in" button anytime. Tell us what you\'re feeling. Get tips that actually help. Your crew gets notified and can talk you through it.',
  },
  {
    id: 'weakness',
    type: 'question',
    tag: 'PERSONALIZE',
    title: 'What\'s your weakness?',
    subtitle: 'We\'ll find you healthy alternatives',
    options: [
      'Fast food',
      'Chips & salty snacks',
      'Candy & sweets',
      'Soda & sugary drinks',
      'Ice cream',
      'Pizza',
      'Late night delivery',
    ],
    allowCustom: true,
  },
  {
    id: 'trigger',
    type: 'question',
    tag: 'PERSONALIZE',
    title: 'When do you give in?',
    subtitle: 'We\'ll send help at the right time',
    options: [
      'Late at night',
      'When stressed',
      'When bored',
      'With friends',
      'When too hungry',
      'When emotional',
    ],
    allowCustom: true,
  },
];

const HEALTHY_SWAPS: Record<string, string> = {
  'Fast food': 'Chipotle bowls, homemade burgers, grilled chicken wraps',
  'Chips & salty snacks': 'Popcorn, roasted nuts, seaweed snacks, veggie chips',
  'Candy & sweets': 'Dark chocolate, frozen grapes, dates with almond butter',
  'Soda & sugary drinks': 'Sparkling water, unsweetened iced tea, Olipop',
  'Ice cream': 'Greek yogurt with honey, frozen banana, Halo Top',
  'Pizza': 'Cauliflower crust, homemade naan pizzas, Blaze with veggies',
  'Late night delivery': 'Protein bars, rice cakes with PB, prep a snack drawer',
};

export default function CommitIntroScreen() {
  const { goal } = useLocalSearchParams<{ goal: string }>();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [customInput, setCustomInput] = useState('');

  const slide = SLIDES[currentSlide];
  const isLastSlide = currentSlide === SLIDES.length - 1;
  const isQuestionSlide = slide.type === 'question';
  const progress = (currentSlide + 1) / SLIDES.length;

  const canContinue = !isQuestionSlide || customInput.trim() || answers[slide.id];

  const goNext = () => {
    if (isQuestionSlide) {
      const answer = customInput.trim() || answers[slide.id];
      if (!answer) return;
      setAnswers({ ...answers, [slide.id]: answer });
      setCustomInput('');
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (isLastSlide) {
      const finalAnswers = { ...answers };
      if (customInput.trim()) {
        finalAnswers[slide.id] = customInput.trim();
      }

      const weakness = finalAnswers.weakness || '';
      const healthySwap = HEALTHY_SWAPS[weakness] || 'Healthier versions of your favorites';

      router.push({
        pathname: '/(onboarding)/roadmap',
        params: {
          goal: goal,
          answers: JSON.stringify(finalAnswers),
          healthySwap: healthySwap,
        },
      });
    } else {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const goBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
      setCustomInput('');
    } else {
      router.back();
    }
  };

  const selectOption = (option: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setAnswers({ ...answers, [slide.id]: option });
    setCustomInput('');
  };

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#08080C', '#0F0A14', '#08080C']}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={goBack} hitSlop={16} style={styles.backButton}>
            <Ionicons name="chevron-back" size={24} color="rgba(255,255,255,0.6)" />
          </Pressable>

          <View style={styles.progressContainer}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
            </View>
          </View>

          <View style={{ width: 44 }} />
        </View>

        {/* Content */}
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Tag */}
          <Animated.View
            key={`tag-${currentSlide}`}
            entering={FadeInDown.duration(400)}
          >
            <Text style={styles.tag}>{slide.tag}</Text>
          </Animated.View>

          {/* Title */}
          <Animated.Text
            key={`title-${currentSlide}`}
            entering={FadeInDown.delay(100).duration(400)}
            style={styles.title}
          >
            {slide.title}
          </Animated.Text>

          {/* Subtitle for questions */}
          {slide.subtitle && isQuestionSlide && (
            <Animated.Text
              key={`subtitle-${currentSlide}`}
              entering={FadeInDown.delay(150).duration(400)}
              style={styles.questionSubtitle}
            >
              {slide.subtitle}
            </Animated.Text>
          )}

          {/* Highlight */}
          {slide.highlight && (
            <Animated.View
              key={`highlight-${currentSlide}`}
              entering={FadeInDown.delay(150).duration(400)}
              style={styles.highlightContainer}
            >
              <Text style={styles.highlight}>{slide.highlight}</Text>
            </Animated.View>
          )}

          {/* Body */}
          {slide.body && (
            <Animated.Text
              key={`body-${currentSlide}`}
              entering={FadeInDown.delay(200).duration(400)}
              style={styles.body}
            >
              {slide.body}
            </Animated.Text>
          )}

          {/* Source subtitle */}
          {slide.subtitle && !isQuestionSlide && (
            <Animated.Text
              key={`source-${currentSlide}`}
              entering={FadeInDown.delay(250).duration(400)}
              style={styles.source}
            >
              {slide.subtitle}
            </Animated.Text>
          )}

          {/* Bullets */}
          {slide.bullets && (
            <Animated.View
              key={`bullets-${currentSlide}`}
              entering={FadeInDown.delay(200).duration(400)}
              style={styles.bullets}
            >
              {slide.bullets.map((bullet, idx) => (
                <View key={idx} style={styles.bulletRow}>
                  <View style={styles.bulletIcon}>
                    <Text style={styles.bulletIconText}>{bullet.icon}</Text>
                  </View>
                  <Text style={styles.bulletText}>{bullet.text}</Text>
                </View>
              ))}
            </Animated.View>
          )}

          {/* Question Options */}
          {slide.options && (
            <Animated.View
              key={`options-${currentSlide}`}
              entering={FadeInUp.delay(200).duration(400)}
              style={styles.options}
            >
              {slide.options.map((option, idx) => {
                const isSelected = answers[slide.id] === option && !customInput.trim();
                return (
                  <TouchableOpacity
                    key={idx}
                    style={[
                      styles.optionCard,
                      isSelected && styles.optionCardSelected,
                    ]}
                    onPress={() => selectOption(option)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                      {option}
                    </Text>
                    {isSelected && (
                      <View style={styles.checkCircle}>
                        <Ionicons name="checkmark" size={14} color="#FFF" />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}

              {slide.allowCustom && (
                <View style={[styles.customInput, customInput.trim() && styles.customInputActive]}>
                  <TextInput
                    style={styles.input}
                    placeholder="Something else..."
                    placeholderTextColor="rgba(255,255,255,0.3)"
                    value={customInput}
                    onChangeText={setCustomInput}
                  />
                </View>
              )}
            </Animated.View>
          )}

          <View style={{ height: 120 }} />
        </ScrollView>

        {/* Bottom */}
        <View style={styles.bottom}>
          <Pressable onPress={goNext} disabled={!canContinue}>
            <LinearGradient
              colors={canContinue ? ['#A855F7', '#9333EA'] : ['#2A2A35', '#2A2A35']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.nextButton}
            >
              <Text style={[styles.nextText, !canContinue && styles.nextTextDisabled]}>
                {isLastSlide ? 'See My Plan' : 'Continue'}
              </Text>
              <Ionicons
                name="arrow-forward"
                size={20}
                color={canContinue ? '#FFF' : 'rgba(255,255,255,0.3)'}
              />
            </LinearGradient>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#08080C',
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 16,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressContainer: {
    flex: 1,
  },
  progressTrack: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#A855F7',
    borderRadius: 2,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 28,
    paddingTop: 24,
  },
  tag: {
    fontSize: 12,
    fontWeight: '700',
    color: '#A855F7',
    letterSpacing: 3,
    marginBottom: 16,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    lineHeight: 44,
    marginBottom: 16,
  },
  questionSubtitle: {
    fontSize: 17,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 28,
  },
  highlightContainer: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(168,85,247,0.15)',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(168,85,247,0.3)',
  },
  highlight: {
    fontSize: 28,
    fontWeight: '800',
    color: '#A855F7',
  },
  body: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 30,
  },
  source: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.5)',
    fontStyle: 'italic',
    marginTop: 16,
  },
  bullets: {
    gap: 18,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  bulletIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(168,85,247,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(168,85,247,0.2)',
  },
  bulletIconText: {
    fontSize: 20,
  },
  bulletText: {
    flex: 1,
    fontSize: 17,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 26,
  },
  options: {
    gap: 12,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  optionCardSelected: {
    backgroundColor: 'rgba(168,85,247,0.15)',
    borderColor: '#A855F7',
  },
  optionText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    flex: 1,
  },
  optionTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  checkCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#A855F7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  customInput: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  customInputActive: {
    borderColor: '#A855F7',
  },
  input: {
    padding: 18,
    fontSize: 16,
    color: '#FFFFFF',
  },
  bottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 16,
    backgroundColor: '#08080C',
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
    gap: 10,
  },
  nextText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  nextTextDisabled: {
    color: 'rgba(255,255,255,0.3)',
  },
});