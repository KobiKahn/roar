import React from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import trainingExercises from '../data/exercises.json';
import voiceTips from '../data/voiceTips.json';
import { useXpToast } from '../components/XpToast.js';
import { useAppTheme } from '../components/AppTheme.js';
import { getExerciseXp, getRankProgress } from '../utils/progression.js';
import { getLocalizedDailyTip, getLocalizedValue, t } from '../utils/language.js';
import { getUserProgress } from '../utils/storage.js';
import { colors as themeColors } from '../theme/colors.js';

const todaysChecklist = [
  'diaphragm-breathing-hold',
  'chest-resonance-humming',
  'descending-pitch-glide',
  'monotone-control-training',
];

function getTrainingDate() {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
  }).format(new Date());
}

function formatMinutes(totalSeconds) {
  return `${Math.round(totalSeconds / 60)} min`;
}

function getDayOfYear() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);

  return Math.floor((now - start) / 86400000);
}

export default function TrainingScreen({ navigation, route, isPremium = false }) {
  const { showXpToast } = useXpToast();
  const { colors } = useAppTheme();
  const trainingDate = React.useMemo(getTrainingDate, []);
  const [userProgress, setUserProgress] = React.useState(null);
  const selectedLanguage = userProgress?.selectedLanguage || 'english';
  const dailyTip = React.useMemo(() => voiceTips[getDayOfYear() % voiceTips.length], []);
  const localizedDailyTip = getLocalizedDailyTip(dailyTip, selectedLanguage);
  const rankProgress = getRankProgress(userProgress?.xp || 0);
  const todaysExercises = React.useMemo(
    () => todaysChecklist
      .map((exerciseId) => trainingExercises.find((exercise) => exercise.id === exerciseId))
      .filter(Boolean),
    []
  );
  const todaysDuration = React.useMemo(
    () => formatMinutes(todaysExercises.reduce((total, exercise) => total + exercise.durationSeconds, 0)),
    [todaysExercises]
  );

  useFocusEffect(
    React.useCallback(() => {
      let isActive = true;

      getUserProgress()
        .then((progress) => {
          if (isActive) {
            setUserProgress(progress);
          }
        })
        .catch(() => {});

      return () => {
        isActive = false;
      };
    }, [])
  );

  useFocusEffect(
    React.useCallback(() => {
      const pendingXpToast = route?.params?.pendingXpToast;

      if (!pendingXpToast) {
        return undefined;
      }

      const timer = setTimeout(() => {
        showXpToast(pendingXpToast, route?.params?.pendingXpLabel || 'XP received');
        navigation.setParams({
          pendingXpToast: undefined,
          pendingXpLabel: undefined,
        });
      }, 350);

      return () => clearTimeout(timer);
    }, [navigation, route?.params?.pendingXpLabel, route?.params?.pendingXpToast, showXpToast])
  );
  const handleStartSession = () => {
    if (!isPremium) {
      navigation.navigate('Payment', { returnRoute: 'Training' });
      return;
    }

    navigation.navigate('Exercise', {
      exerciseId: todaysExercises[0]?.id || trainingExercises[0].id,
      isDailyTraining: true,
    });
  };

  const handleExercisePress = (exerciseIndex) => {
    const exercise = trainingExercises[exerciseIndex];

    if (!exercise) {
      return;
    }

    const isLocked = exercise?.premium && !isPremium;

    if (isLocked) {
      navigation.navigate('Payment', { returnRoute: 'Training' });
      return;
    }

    navigation.navigate('Exercise', { exerciseId: exercise.id });
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topGrid}>
        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.statValue, { color: colors.text }]}>🔥 {userProgress?.streak || 0}</Text>
          <Text style={[styles.statLabel, { color: colors.muted }]}>day streak</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.statValue, { color: colors.text }]}>{userProgress?.rank || 'Fox'}</Text>
          <Text style={[styles.statLabel, { color: colors.muted }]}>current rank</Text>
        </View>
      </View>

      <View style={[styles.quoteCard, { backgroundColor: colors.elevated, borderColor: colors.accent }]}>
        <Text style={[styles.quoteLabel, { color: colors.muted }]}>{t(selectedLanguage, 'dailyTip')}</Text>
        <Text style={[styles.quoteText, { color: colors.text }]}>{localizedDailyTip}</Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, !isPremium && styles.lockedSessionCard]}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Today's Training</Text>
            <Text style={[styles.cardMeta, { color: colors.muted }]}>{trainingDate}</Text>
          </View>
          {!isPremium ? <Text style={styles.premiumTag}>Premium</Text> : null}
        </View>

        <View style={styles.sessionStatsRow}>
          <View style={[styles.sessionStat, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
            <Text style={[styles.sessionStatValue, { color: colors.text }]}>{todaysDuration}</Text>
            <Text style={[styles.sessionStatLabel, { color: colors.subtle }]}>{t(selectedLanguage, 'trainingLength')}</Text>
          </View>
          <View style={[styles.sessionStat, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
            <Text style={[styles.sessionStatValue, { color: colors.text }]}>{todaysExercises.length}</Text>
            <Text style={[styles.sessionStatLabel, { color: colors.subtle }]}>{t(selectedLanguage, 'exercisesToday')}</Text>
          </View>
        </View>

        {!isPremium ? (
          <View style={styles.lockedOverlay}>
            <Text style={styles.lockedTitle}>Premium session locked</Text>
            <Text style={styles.lockedText}>Upgrade to unlock personalized daily training sessions.</Text>
          </View>
        ) : null}
      </View>

      <TouchableOpacity style={[styles.startButton, { backgroundColor: colors.accent }]} onPress={handleStartSession}>
        <Text style={styles.startButtonText}>START SESSION</Text>
      </TouchableOpacity>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Progress</Text>
            <Text style={[styles.cardMeta, { color: colors.muted }]}>Lifetime progress</Text>
          </View>
          <Text style={styles.hzText}>{userProgress?.xp || 0} XP</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${rankProgress.progress * 100}%` }]} />
        </View>
        <Text style={styles.progressLabel}>
          {rankProgress.nextRank ? `${userProgress?.xp || 0} XP toward ${rankProgress.nextRank.name}` : 'Dragon rank unlocked'}
        </Text>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>30 Voice Training Exercises</Text>

      {trainingExercises.map((exercise, index) => {
        const isLocked = exercise.premium && !isPremium;
        const exerciseTitle = getLocalizedValue(exercise.localizedTitle, selectedLanguage) || exercise.title;
        const exerciseDescription =
          getLocalizedValue(exercise.localizedDescription, selectedLanguage) || exercise.description;
        const exerciseXp = getExerciseXp(exercise.difficulty);

        return (
          <TouchableOpacity
            key={exercise.id}
            style={[styles.exerciseCard, { backgroundColor: colors.surface, borderColor: colors.border }, isLocked && styles.lockedExercise]}
            onPress={() => handleExercisePress(index)}
          >
            <View style={styles.exerciseNumber}>
              <Text style={styles.exerciseNumberText}>{index + 1}</Text>
            </View>
            <View style={styles.exerciseCopy}>
              <View style={styles.exerciseTitleRow}>
                <Text style={[styles.exerciseTitle, { color: colors.text }]}>{exerciseTitle}</Text>
                <Text style={styles.durationTag}>{exercise.duration}</Text>
                {exercise.premium ? <Text style={styles.premiumTag}>Premium</Text> : null}
              </View>
              <Text style={[styles.exerciseDescription, { color: colors.muted }]}>{exerciseDescription}</Text>
              <View style={styles.exerciseMetaRow}>
                <Text style={styles.exerciseMeta}>{exercise.difficulty}</Text>
                <Text style={styles.exerciseMeta}>{exercise.category}</Text>
                <Text style={styles.exerciseMeta}>+{exerciseXp} XP</Text>
              </View>
            </View>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: themeColors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 78,
    paddingBottom: 28,
  },
  topGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: themeColors.card,
    borderColor: themeColors.border,
    borderWidth: 1,
    shadowColor: themeColors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 4,
  },
  statValue: {
    color: themeColors.textPrimary,
    fontSize: 28,
    fontWeight: '900',
    lineHeight: 34,
  },
  statLabel: {
    color: themeColors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
    textTransform: 'uppercase',
  },
  quoteCard: {
    paddingHorizontal: 16,
    paddingVertical: 13,
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: themeColors.cardSecondary,
    borderColor: themeColors.accent,
    borderWidth: 1,
    shadowColor: themeColors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  quoteLabel: {
    color: themeColors.textSecondary,
    fontSize: 10,
    fontWeight: '800',
    marginBottom: 5,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  quoteText: {
    color: themeColors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
    textAlign: 'center',
  },
  startButton: {
    minHeight: 62,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    borderRadius: 12,
    backgroundColor: themeColors.accent,
    shadowColor: themeColors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 5,
  },
  startButtonText: {
    color: themeColors.background,
    fontSize: 18,
    fontWeight: '900',
  },
  card: {
    padding: 16,
    marginBottom: 14,
    borderRadius: 12,
    backgroundColor: themeColors.card,
    borderColor: themeColors.border,
    borderWidth: 1,
    shadowColor: themeColors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardTitle: {
    color: themeColors.textPrimary,
    fontSize: 19,
    fontWeight: '900',
  },
  cardMeta: {
    color: themeColors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
    textTransform: 'uppercase',
  },
  minutesText: {
    color: themeColors.accentSecondary,
    fontSize: 15,
    fontWeight: '900',
  },
  lockedSessionCard: {
    opacity: 0.86,
  },
  sessionStatsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  sessionStat: {
    flex: 1,
    minHeight: 70,
    justifyContent: 'center',
    padding: 12,
    borderRadius: 10,
    backgroundColor: themeColors.cardSecondary,
    borderColor: themeColors.border,
    borderWidth: 1,
  },
  sessionStatValue: {
    color: themeColors.textPrimary,
    fontSize: 22,
    fontWeight: '900',
  },
  sessionStatLabel: {
    color: themeColors.textSecondary,
    fontSize: 10,
    fontWeight: '900',
    marginTop: 4,
    textTransform: 'uppercase',
  },
  lockedOverlay: {
    marginTop: 12,
    padding: 12,
    borderRadius: 10,
    backgroundColor: themeColors.background,
    borderColor: themeColors.accent,
    borderWidth: 1,
  },
  lockedTitle: {
    color: themeColors.textPrimary,
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 4,
  },
  lockedText: {
    color: themeColors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 17,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  checkDot: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    borderRadius: 12,
    backgroundColor: themeColors.border,
  },
  checkDotText: {
    color: themeColors.accentSecondary,
    fontSize: 11,
    fontWeight: '900',
  },
  checkText: {
    flex: 1,
    color: themeColors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 19,
  },
  checkDuration: {
    color: themeColors.accentSecondary,
    fontSize: 12,
    fontWeight: '900',
    marginLeft: 10,
  },
  hzText: {
    color: themeColors.textPrimary,
    fontSize: 22,
    fontWeight: '900',
  },
  progressTrack: {
    height: 8,
    overflow: 'hidden',
    borderRadius: 4,
    backgroundColor: themeColors.border,
  },
  progressFill: {
    width: '68%',
    height: '100%',
    borderRadius: 4,
    backgroundColor: themeColors.accent,
  },
  progressLabel: {
    color: themeColors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 8,
  },
  sectionTitle: {
    color: themeColors.textPrimary,
    fontSize: 20,
    fontWeight: '900',
    marginTop: 8,
    marginBottom: 12,
  },
  exerciseCard: {
    flexDirection: 'row',
    padding: 14,
    marginBottom: 10,
    borderRadius: 12,
    backgroundColor: themeColors.card,
    borderColor: themeColors.border,
    borderWidth: 1,
    shadowColor: themeColors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 2,
  },
  lockedExercise: {
    opacity: 0.76,
  },
  exerciseNumber: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderRadius: 17,
    backgroundColor: themeColors.border,
  },
  exerciseNumberText: {
    color: themeColors.accentSecondary,
    fontSize: 13,
    fontWeight: '900',
  },
  exerciseCopy: {
    flex: 1,
  },
  exerciseTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 5,
  },
  exerciseTitle: {
    flex: 1,
    color: themeColors.textPrimary,
    fontSize: 15,
    fontWeight: '900',
    lineHeight: 20,
  },
  premiumTag: {
    color: themeColors.background,
    fontSize: 10,
    fontWeight: '900',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 7,
    backgroundColor: themeColors.accentSecondary,
    overflow: 'hidden',
  },
  durationTag: {
    color: themeColors.accentSecondary,
    fontSize: 10,
    fontWeight: '900',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 7,
    backgroundColor: themeColors.border,
    overflow: 'hidden',
  },
  exerciseDescription: {
    color: themeColors.textSecondary,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 17,
  },
  exerciseMetaRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 9,
  },
  exerciseMeta: {
    color: themeColors.textSecondary,
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
});
