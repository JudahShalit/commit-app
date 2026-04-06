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
    View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

interface SlideData {
  id: string;
  tag: string;
  title: string;
  subtitle?: string;
  body?: string;
  items?: { icon: string; text: string }[];
}

const SLIDES: SlideData[] = [
  {
    id: 'swap',
    tag: 'YOUR HEALTHY SWAP',
    title: 'Instead of junk, try these',
    // body will be injected from healthySwap param
  },
  {
    id: 'support',
    tag: 'PERSONALIZED SUPPORT',
    title: 'We\'ve got your back',
    // body will be injected from trigger answer
  },
  {
    id: 'prep',
    tag: 'BEFORE YOU START',
    title: 'Prep day',
    subtitle: 'Set yourself up for success',
    items: [
      { icon: '📱', text: 'Delete delivery apps' },
      { icon: '🗑️', text: 'Clean out your pantry' },
      { icon: '🥗', text: 'Stock up on healthy food' },
    ],
  },
  {
    id: 'week1',
    tag: 'WEEK 1',
    title: 'DETOX',
    subtitle: 'Survive the hardest part',
    items: [
      { icon: '1', text: 'Cook your first meal' },
      { icon: '2', text: 'Find your go-to healthy snack' },
      { icon: '3', text: 'Meal prep for the week' },
      { icon: '4', text: 'Reflect on week 1' },
    ],
  },
  {
    id: 'journey',
    tag: 'THE JOURNEY AHEAD',
    title: 'Weeks 2-4',
    items: [
      { icon: '2', text: 'ROUTINE — Build systems that stick' },
      { icon: '3', text: 'LEVEL UP — Handle any situation' },
      { icon: '4', text: 'LOCK IN — This is who you are now' },
    ],
  },
  {
    id: 'daily',
    tag: 'EVERY SINGLE DAY',
    title: 'Your daily commitments',
    items: [
      { icon: '🚫', text: 'No junk food' },
      { icon: '📸', text: 'Log your meals with photos' },
      { icon: '✅', text: 'Complete your daily task' },
    ],
  },
];

export default function RoadmapScreen() {
  const { goal, answers: answersString, healthySwap } = useLocalSearchParams<{
    goal: string;
    answers: string;
    healthySwap: string;
  }>();

  const [currentSlide, setCurrentSlide] = useState(0);
  const answers = answersString ? JSON.parse(answersString) : {};

  const progress = (currentSlide + 1) / SLIDES.length;
  const slide = SLIDES[currentSlide];
  const isLastSlide = currentSlide === SLIDES.length - 1;

  const goNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (isLastSlide) {
      router.push({
        pathname: '/(onboarding)/confirm',
        params: {
          goal,
          answers: answersString,
          healthySwap,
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
    } else {
      router.back();
    }
  };

  // Dynamic content for specific slides
  const getSlideBody = () => {
    if (slide.id === 'swap') {
      return healthySwap || 'Healthier versions of your favorites';
    }
    if (slide.id === 'support') {
      const trigger = answers.trigger || 'when you need it';
      return `We'll send extra support ${trigger.toLowerCase()}. Your crew will be there when it gets hard.`;
    }
    return slide.body;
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

          {/* Subtitle */}
          {slide.subtitle && (
            <Animated.Text
              key={`subtitle-${currentSlide}`}
              entering={FadeInDown.delay(150).duration(400)}
              style={styles.subtitle}
            >
              {slide.subtitle}
            </Animated.Text>
          )}

          {/* Body (for swap and support slides) */}
          {(slide.id === 'swap' || slide.id === 'support') && (
            <Animated.View
              key={`body-${currentSlide}`}
              entering={FadeInDown.delay(200).duration(400)}
              style={styles.bodyCard}
            >
              <Text style={styles.bodyText}>{getSlideBody()}</Text>
            </Animated.View>
          )}

          {/* Items */}
          {slide.items && (
            <Animated.View
              key={`items-${currentSlide}`}
              entering={FadeInDown.delay(200).duration(400)}
              style={styles.items}
            >
              {slide.items.map((item, idx) => (
                <View key={idx} style={styles.itemRow}>
                  <View style={styles.itemIcon}>
                    <Text style={styles.itemIconText}>{item.icon}</Text>
                  </View>
                  <Text style={styles.itemText}>{item.text}</Text>
                </View>
              ))}
            </Animated.View>
          )}

          <View style={{ height: 120 }} />
        </ScrollView>

        {/* Bottom */}
        <View style={styles.bottom}>
          <Pressable onPress={goNext}>
            <LinearGradient
              colors={['#A855F7', '#9333EA']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.nextButton}
            >
              <Text style={styles.nextText}>
                {isLastSlide ? 'Looks Good' : 'Continue'}
              </Text>
              <Ionicons name="arrow-forward" size={20} color="#FFF" />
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
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 17,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 28,
  },
  bodyCard: {
    backgroundColor: 'rgba(168,85,247,0.1)',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(168,85,247,0.2)',
  },
  bodyText: {
    fontSize: 20,
    color: '#FFFFFF',
    lineHeight: 32,
    fontWeight: '500',
  },
  items: {
    gap: 16,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: 'rgba(255,255,255,0.04)',
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  itemIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(168,85,247,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(168,85,247,0.2)',
  },
  itemIconText: {
    fontSize: 20,
  },
  itemText: {
    flex: 1,
    fontSize: 17,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 24,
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
});