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
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

const START_OPTIONS = [
  { id: 'today', label: 'Today', sublabel: 'Start right now' },
  { id: 'tomorrow', label: 'Tomorrow', sublabel: 'Start fresh in the morning' },
  { id: 'monday', label: 'Next Monday', sublabel: 'Start of the week' },
];

export default function ConfirmScreen() {
  const { goal, answers: answersString, healthySwap } = useLocalSearchParams<{
    goal: string;
    answers: string;
    healthySwap: string;
  }>();

  const [selectedStart, setSelectedStart] = useState('tomorrow');

  const getStartDate = () => {
    const today = new Date();
    if (selectedStart === 'today') return today;
    if (selectedStart === 'tomorrow') {
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      return tomorrow;
    }
    if (selectedStart === 'monday') {
      const monday = new Date(today);
      const daysUntilMonday = (8 - today.getDay()) % 7 || 7;
      monday.setDate(monday.getDate() + daysUntilMonday);
      return monday;
    }
    return today;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleConfirm = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    router.push({
      pathname: '/(auth)/login',
      params: {
        goal: goal,
        answers: answersString,
        healthySwap: healthySwap,
        startDate: getStartDate().toISOString(),
      },
    });
  };

  const goBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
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
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          {/* Title */}
          <Animated.View entering={FadeInDown.duration(400)}>
            <Text style={styles.tag}>YOU'RE READY</Text>
          </Animated.View>

          <Animated.Text
            entering={FadeInDown.delay(100).duration(400)}
            style={styles.title}
          >
            {goal}
          </Animated.Text>

          <Animated.Text
            entering={FadeInDown.delay(150).duration(400)}
            style={styles.subtitle}
          >
            30 days. 25+ tasks. Let's do this.
          </Animated.Text>

          {/* Stats Card */}
          <Animated.View
            entering={FadeInDown.delay(200).duration(400)}
            style={styles.statsCard}
          >
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>30</Text>
              <Text style={styles.statLabel}>days</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>25+</Text>
              <Text style={styles.statLabel}>tasks</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>4</Text>
              <Text style={styles.statLabel}>milestones</Text>
            </View>
          </Animated.View>

          {/* Commitments */}
          <Animated.View
            entering={FadeInDown.delay(250).duration(400)}
            style={styles.section}
          >
            <Text style={styles.sectionTitle}>WHAT YOU'RE COMMITTING TO</Text>
            <View style={styles.commitments}>
              {[
                'Check in daily with your crew',
                'Log all your meals with photos',
                'Complete your daily tasks',
                'Hold your crew accountable too',
              ].map((item, idx) => (
                <View key={idx} style={styles.commitmentRow}>
                  <Ionicons name="checkmark-circle" size={22} color="#A855F7" />
                  <Text style={styles.commitmentText}>{item}</Text>
                </View>
              ))}
            </View>
          </Animated.View>

          {/* Start Date */}
          <Animated.View
            entering={FadeInDown.delay(300).duration(400)}
            style={styles.section}
          >
            <Text style={styles.sectionTitle}>WHEN DO YOU WANT TO START?</Text>
            <View style={styles.startOptions}>
              {START_OPTIONS.map((option) => {
                const isSelected = selectedStart === option.id;
                return (
                  <TouchableOpacity
                    key={option.id}
                    style={[
                      styles.startOption,
                      isSelected && styles.startOptionSelected,
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setSelectedStart(option.id);
                    }}
                    activeOpacity={0.8}
                  >
                    <View>
                      <Text style={[
                        styles.startOptionLabel,
                        isSelected && styles.startOptionLabelSelected,
                      ]}>
                        {option.label}
                      </Text>
                      <Text style={styles.startOptionSublabel}>{option.sublabel}</Text>
                    </View>
                    {isSelected && (
                      <View style={styles.checkCircle}>
                        <Ionicons name="checkmark" size={14} color="#FFF" />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.startDateCard}>
              <Ionicons name="calendar-outline" size={20} color="#A855F7" />
              <Text style={styles.startDateText}>
                Day 1 starts{' '}
                <Text style={styles.startDateHighlight}>{formatDate(getStartDate())}</Text>
              </Text>
            </View>
          </Animated.View>

          <View style={{ height: 140 }} />
        </ScrollView>

        {/* Bottom */}
        <View style={styles.bottom}>
          <Pressable onPress={handleConfirm}>
            <LinearGradient
              colors={['#A855F7', '#9333EA']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.confirmButton}
            >
              <Text style={styles.confirmText}>Create Account & Start</Text>
              <Ionicons name="arrow-forward" size={20} color="#FFF" />
            </LinearGradient>
          </Pressable>
          <Text style={styles.bottomNote}>Next: Invite friends to hold you accountable</Text>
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
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 28,
  },
  tag: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 3,
    marginBottom: 12,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: '#A855F7',
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 17,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 28,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 20,
    padding: 24,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 2,
    marginBottom: 16,
  },
  commitments: {
    gap: 14,
  },
  commitmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  commitmentText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
  },
  startOptions: {
    gap: 12,
  },
  startOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  startOptionSelected: {
    backgroundColor: 'rgba(168,85,247,0.12)',
    borderColor: '#A855F7',
  },
  startOptionLabel: {
    fontSize: 17,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
  },
  startOptionLabelSelected: {
    color: '#FFFFFF',
  },
  startOptionSublabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.4)',
    marginTop: 2,
  },
  checkCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#A855F7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  startDateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(168,85,247,0.1)',
    borderRadius: 14,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: 'rgba(168,85,247,0.2)',
  },
  startDateText: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.8)',
  },
  startDateHighlight: {
    color: '#A855F7',
    fontWeight: '700',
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
  confirmButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
    gap: 10,
  },
  confirmText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  bottomNote: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.4)',
    textAlign: 'center',
    marginTop: 14,
  },
});