import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: SCREEN_W } = Dimensions.get('window');

interface SlideData {
  id: string;
  tag: string;
  tagColor: string;
  title: string;
  body: string;
}

const SLIDES: SlideData[] = [
  {
    id: 'problem',
    tag: 'THE PROBLEM',
    tagColor: '#E94560',
    title: 'You keep saying "I\'ll start tomorrow"',
    body: 'You set goals. You try for a few days. Then life gets busy, motivation fades, and you\'re back to square one. Sound familiar?',
  },
  {
    id: 'solution',
    tag: 'THE SOLUTION',
    tagColor: '#A855F7',
    title: 'What if your friends could see everything?',
    body: 'Every meal. Every workout. Every slip-up. When your crew is watching, quitting isn\'t an option.',
  },
  {
    id: 'how',
    tag: 'HOW IT WORKS',
    tagColor: '#3B82F6',
    title: 'Commit together. Show up daily.',
    body: 'Pick a goal. Invite friends. Check in every day. Your crew sees your progress in real-time. Miss a day? They\'ll know.',
  },
  {
    id: 'plan',
    tag: 'YOUR PLAN',
    tagColor: '#10B981',
    title: 'We build you a 30-day roadmap',
    body: 'Based on what you want to achieve, we create a personalized plan with daily tasks, weekly milestones, and everything you need to succeed.',
  },
  {
    id: 'choice',
    tag: 'YOUR CHOICE',
    tagColor: '#FF6B35',
    title: 'Normal or Savage mode?',
    body: 'Choose supportive nudges or brutal accountability. Either way, your crew holds you to your word. No excuses. No hiding.',
  },
];

export default function OnboardingScreen() {
  const scrollRef = useRef<ScrollView>(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  const slide = SLIDES[currentSlide];
  const isLastSlide = currentSlide === SLIDES.length - 1;
  const progress = (currentSlide + 1) / SLIDES.length;

  const goNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (isLastSlide) {
      router.push('/(onboarding)/goal');
    } else {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const goBack = () => {
    if (currentSlide > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setCurrentSlide(currentSlide - 1);
    }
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
          {currentSlide > 0 ? (
            <Pressable onPress={goBack} hitSlop={16} style={styles.backButton}>
              <Ionicons name="chevron-back" size={24} color="rgba(255,255,255,0.6)" />
            </Pressable>
          ) : (
            <View style={{ width: 44 }} />
          )}

          <View style={styles.progressContainer}>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${progress * 100}%`, backgroundColor: slide.tagColor },
                ]}
              />
            </View>
          </View>

          <View style={{ width: 44 }} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Animated.View
            key={`tag-${currentSlide}`}
            entering={FadeInDown.duration(400)}
          >
            <Text style={[styles.tag, { color: slide.tagColor }]}>{slide.tag}</Text>
          </Animated.View>

          <Animated.Text
            key={`title-${currentSlide}`}
            entering={FadeInDown.delay(100).duration(400)}
            style={styles.title}
          >
            {slide.title}
          </Animated.Text>

          <Animated.Text
            key={`body-${currentSlide}`}
            entering={FadeInDown.delay(200).duration(400)}
            style={styles.body}
          >
            {slide.body}
          </Animated.Text>
        </View>

        {/* Bottom */}
        <View style={styles.bottom}>
          <Pressable onPress={goNext}>
            <LinearGradient
              colors={[slide.tagColor, shadeColor(slide.tagColor, -20)]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.nextButton}
            >
              <Text style={styles.nextText}>
                {isLastSlide ? 'Get Started' : 'Continue'}
              </Text>
              <Ionicons name="arrow-forward" size={20} color="#FFF" />
            </LinearGradient>
          </Pressable>

          {/* Dots */}
          <View style={styles.dots}>
            {SLIDES.map((_, idx) => (
              <View
                key={idx}
                style={[
                  styles.dot,
                  idx === currentSlide && { backgroundColor: slide.tagColor, width: 24 },
                ]}
              />
            ))}
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

// Helper to darken color for gradient
function shadeColor(color: string, percent: number): string {
  const num = parseInt(color.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) + amt;
  const G = ((num >> 8) & 0x00ff) + amt;
  const B = (num & 0x0000ff) + amt;
  return (
    '#' +
    (
      0x1000000 +
      (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
      (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
      (B < 255 ? (B < 1 ? 0 : B) : 255)
    )
      .toString(16)
      .slice(1)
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
    borderRadius: 2,
  },
  content: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: 'center',
  },
  tag: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 3,
    marginBottom: 16,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    lineHeight: 44,
    marginBottom: 20,
  },
  body: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.7)',
    lineHeight: 30,
  },
  bottom: {
    paddingHorizontal: 24,
    paddingBottom: 40,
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
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
});