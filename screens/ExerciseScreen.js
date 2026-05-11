import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import exercises from '../data/exercises.json';
import { XP_REWARDS, addXp, getExerciseXp } from '../utils/progression.js';
import { getLocalizedValue, t } from '../utils/language.js';
import { getUserProgress, updateUserProgress } from '../utils/storage.js';
import { useAppTheme } from '../components/AppTheme.js';
import { colors as themeColors } from '../theme/colors.js';

const countdownSegments = Array.from({ length: 48 }, (_, index) => index);

function formatTimer(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function getDifficultyStyle(difficulty) {
  if (difficulty === 'Advanced') {
    return styles.advancedBadge;
  }

  if (difficulty === 'Intermediate') {
    return styles.intermediateBadge;
  }

  return styles.beginnerBadge;
}

function isSameLocalDay(dateValue, comparisonDate = new Date()) {
  if (!dateValue) {
    return false;
  }

  const date = new Date(dateValue);

  return (
    date.getFullYear() === comparisonDate.getFullYear() &&
    date.getMonth() === comparisonDate.getMonth() &&
    date.getDate() === comparisonDate.getDate()
  );
}

export default function ExerciseScreen({ navigation, route }) {
  const { colors } = useAppTheme();
  const exerciseId = route?.params?.exerciseId;
  const isDailyTraining = Boolean(route?.params?.isDailyTraining);
  const exercise = React.useMemo(
    () => exercises.find((item) => item.id === exerciseId) || exercises[0],
    [exerciseId]
  );
  const [isStarted, setIsStarted] = React.useState(false);
  const [isComplete, setIsComplete] = React.useState(false);
  const [remainingSeconds, setRemainingSeconds] = React.useState(exercise.durationSeconds || 0);
  const [selectedLanguage, setSelectedLanguage] = React.useState('english');
  const [hasSavedCompletion, setHasSavedCompletion] = React.useState(false);
  const [completionXp, setCompletionXp] = React.useState(0);
  const exerciseTitle = getLocalizedValue(exercise.localizedTitle, selectedLanguage) || exercise.title;
  const exerciseDescription = getLocalizedValue(exercise.localizedDescription, selectedLanguage) || exercise.description;
  const exerciseInstructions = getLocalizedValue(exercise.localizedInstructions, selectedLanguage) || exercise.instructions;
  const exerciseXp = getExerciseXp(exercise.difficulty);
  const prompt = exercise.prompts?.[selectedLanguage] || exercise.prompts?.english;
  const countdownProgress = exercise.durationSeconds
    ? 1 - remainingSeconds / exercise.durationSeconds
    : 0;
  const activeCountdownSegments = Math.round(countdownProgress * countdownSegments.length);

  React.useEffect(() => {
    let isMounted = true;

    getUserProgress()
      .then((progress) => {
        if (isMounted) {
          setSelectedLanguage(progress.selectedLanguage || 'english');
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  React.useEffect(() => {
    setIsStarted(false);
    setIsComplete(false);
    setHasSavedCompletion(false);
    setCompletionXp(0);
    setRemainingSeconds(exercise.durationSeconds || 0);
  }, [exercise]);

  React.useEffect(() => {
    if (!isStarted || isComplete || remainingSeconds <= 0) {
      return undefined;
    }

    const timer = setInterval(() => {
      setRemainingSeconds((currentSeconds) => Math.max(0, currentSeconds - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [isComplete, isStarted, remainingSeconds]);

  React.useEffect(() => {
    if (isStarted && remainingSeconds === 0 && !isComplete) {
      setIsComplete(true);
    }
  }, [isComplete, isStarted, remainingSeconds]);

  const handleStart = () => {
    setIsStarted(true);
    setIsComplete(false);
    setRemainingSeconds(exercise.durationSeconds || 0);
  };

  const handleComplete = async () => {
    if (hasSavedCompletion) {
      return;
    }

    setIsComplete(true);
    setHasSavedCompletion(true);

    let earnedXp = exerciseXp;

    try {
      await updateUserProgress((currentProgress) => {
        const hasActivityToday = currentProgress.history.some((item) => isSameLocalDay(item.date));
        earnedXp =
          exerciseXp +
          (isDailyTraining ? XP_REWARDS.dailyTraining : 0) +
          (!hasActivityToday ? XP_REWARDS.streakBonus : 0);
        const updatedProgress = addXp(currentProgress, earnedXp);

        return {
          ...updatedProgress,
          totalSessions: currentProgress.totalSessions + 1,
          completedExercises: (currentProgress.completedExercises || 0) + 1,
          streak: hasActivityToday ? currentProgress.streak : currentProgress.streak + 1,
          history: [
            {
              id: `exercise-${Date.now()}`,
              type: isDailyTraining ? 'daily-training' : 'exercise',
              title: exercise.title,
              xp: earnedXp,
              date: new Date().toISOString(),
            },
            ...currentProgress.history,
          ].slice(0, 30),
        };
      });
      setCompletionXp(earnedXp);
    } catch (error) {
      Alert.alert('Progress not saved', 'The exercise completed, but local progress could not be updated.');
    }

    Alert.alert(
      'Exercise complete',
      `${exerciseTitle} is logged for today.`,
      [
        {
          text: 'Back to Training',
          onPress: () => navigation.navigate('Training', {
            pendingXpToast: earnedXp,
            pendingXpLabel: isDailyTraining ? 'Daily Training complete' : 'Exercise complete',
          }),
        },
        {
          text: 'Stay Here',
          style: 'cancel',
        },
      ]
    );
  };
  const handleBackPress = () => {
    if (hasSavedCompletion && completionXp) {
      navigation.navigate('Training', {
        pendingXpToast: completionXp,
        pendingXpLabel: isDailyTraining ? 'Daily Training complete' : 'Exercise complete',
      });
      return;
    }

    navigation.goBack();
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity style={[styles.backButton, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={handleBackPress}>
        <Text style={[styles.backButtonText, { color: colors.muted }]}>Back</Text>
      </TouchableOpacity>

      <View style={[styles.heroCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.metaRow}>
          <Text style={styles.categoryText}>{exercise.category}</Text>
          <Text style={[styles.difficultyBadge, getDifficultyStyle(exercise.difficulty)]}>
            {exercise.difficulty}
          </Text>
        </View>

        <Text style={[styles.title, { color: colors.text }]}>{exerciseTitle}</Text>
        <Text style={[styles.description, { color: colors.muted }]}>{exerciseDescription}</Text>

        <View style={styles.statRow}>
          <View style={[styles.statBox, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.text }]}>{exercise.duration}</Text>
            <Text style={[styles.statLabel, { color: colors.subtle }]}>Duration</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.text }]}>{exercise.focus}</Text>
            <Text style={[styles.statLabel, { color: colors.subtle }]}>Focus</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.text }]}>+{exerciseXp}</Text>
            <Text style={[styles.statLabel, { color: colors.subtle }]}>XP</Text>
          </View>
        </View>
      </View>

      <View style={styles.timerWrap}>
        <View style={styles.countdownCircle}>
          {countdownSegments.map((segment) => {
            const isActive = segment < activeCountdownSegments || isComplete;

            return (
              <View
                key={segment}
                style={[
                  styles.countdownSegment,
                  {
                    backgroundColor: isActive ? colors.accent : colors.border,
                    transform: [
                      { rotate: `${segment * (360 / countdownSegments.length)}deg` },
                      { translateY: -66 },
                    ],
                  },
                ]}
              />
            );
          })}
          <View style={[styles.countdownCenter, { backgroundColor: colors.surface }]}>
            <Text style={[styles.timerLabel, { color: colors.muted }]}>{isComplete ? 'Finished' : isStarted ? 'In progress' : 'Ready'}</Text>
            <Text style={[styles.timerText, { color: colors.text }]}>{formatTimer(remainingSeconds)}</Text>
          </View>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Goal</Text>
        <Text style={[styles.bodyText, { color: colors.muted }]}>{exercise.goal}</Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>{t(selectedLanguage, 'exercisePromptPrefix')}</Text>
        <Text style={[styles.bodyText, { color: colors.muted }]}>{prompt}</Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Exercise Flow</Text>
        {exerciseInstructions.map((instruction, index) => (
          <View key={instruction} style={styles.stepRow}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>{index + 1}</Text>
            </View>
            <Text style={[styles.stepText, { color: colors.text }]}>{instruction}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Completion Standard</Text>
        <Text style={[styles.bodyText, { color: colors.muted }]}>{exercise.completionCue}</Text>
      </View>

      <TouchableOpacity
        style={[styles.primaryButton, isStarted && styles.secondaryButton]}
        onPress={handleStart}
      >
        <Text style={[styles.primaryButtonText, isStarted && styles.secondaryButtonText]}>
          {isStarted ? 'Restart Exercise' : 'Start Exercise'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.completeButton, !isStarted && styles.disabledButton]}
        onPress={handleComplete}
        disabled={!isStarted}
      >
        <Text style={[styles.completeButtonText, !isStarted && styles.disabledButtonText]}>
          Complete Exercise
        </Text>
      </TouchableOpacity>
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
    paddingTop: 58,
    paddingBottom: 34,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginBottom: 14,
    borderRadius: 10,
    backgroundColor: themeColors.card,
    borderColor: themeColors.border,
    borderWidth: 1,
  },
  backButtonText: {
    color: themeColors.accentSecondary,
    fontSize: 13,
    fontWeight: '900',
  },
  heroCard: {
    padding: 18,
    marginBottom: 14,
    borderRadius: 12,
    backgroundColor: themeColors.card,
    borderColor: themeColors.border,
    borderWidth: 1,
    shadowColor: themeColors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  categoryText: {
    color: themeColors.textSecondary,
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  difficultyBadge: {
    overflow: 'hidden',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  beginnerBadge: {
    color: themeColors.background,
    backgroundColor: themeColors.success,
  },
  intermediateBadge: {
    color: themeColors.background,
    backgroundColor: themeColors.accentSecondary,
  },
  advancedBadge: {
    color: themeColors.textPrimary,
    backgroundColor: themeColors.danger,
  },
  title: {
    color: themeColors.textPrimary,
    fontSize: 34,
    fontWeight: '900',
    lineHeight: 40,
    marginBottom: 12,
  },
  description: {
    color: themeColors.textSecondary,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 22,
  },
  statRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  statBox: {
    flex: 1,
    minHeight: 74,
    justifyContent: 'center',
    padding: 12,
    borderRadius: 10,
    backgroundColor: themeColors.cardSecondary,
    borderColor: themeColors.border,
    borderWidth: 1,
  },
  statValue: {
    color: themeColors.textPrimary,
    fontSize: 17,
    fontWeight: '900',
  },
  statLabel: {
    color: themeColors.textSecondary,
    fontSize: 10,
    fontWeight: '900',
    marginTop: 5,
    textTransform: 'uppercase',
  },
  timerWrap: {
    alignItems: 'center',
    marginBottom: 18,
  },
  countdownCircle: {
    width: 154,
    height: 154,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownSegment: {
    position: 'absolute',
    left: 74.5,
    top: 68,
    width: 5,
    height: 18,
    borderRadius: 3,
  },
  countdownCenter: {
    width: 118,
    height: 118,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 59,
    borderColor: themeColors.accent,
    borderWidth: 1,
  },
  timerLabel: {
    color: themeColors.accentSecondary,
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  timerText: {
    color: themeColors.textPrimary,
    fontSize: 42,
    fontWeight: '900',
    marginTop: 4,
  },
  card: {
    padding: 16,
    marginBottom: 14,
    borderRadius: 12,
    backgroundColor: themeColors.card,
    borderColor: themeColors.border,
    borderWidth: 1,
  },
  cardTitle: {
    color: themeColors.textPrimary,
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 10,
  },
  bodyText: {
    color: themeColors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 21,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 10,
  },
  stepNumber: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    borderRadius: 13,
    backgroundColor: themeColors.border,
  },
  stepNumberText: {
    color: themeColors.accentSecondary,
    fontSize: 11,
    fontWeight: '900',
  },
  stepText: {
    flex: 1,
    color: themeColors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
  },
  primaryButton: {
    minHeight: 58,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    borderRadius: 12,
    backgroundColor: themeColors.accent,
  },
  secondaryButton: {
    backgroundColor: themeColors.border,
    borderColor: themeColors.accent,
    borderWidth: 1,
  },
  primaryButtonText: {
    color: themeColors.background,
    fontSize: 16,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  secondaryButtonText: {
    color: themeColors.textPrimary,
  },
  completeButton: {
    minHeight: 58,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    borderRadius: 12,
    backgroundColor: themeColors.textPrimary,
  },
  completeButtonText: {
    color: themeColors.background,
    fontSize: 16,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  disabledButton: {
    opacity: 0.45,
  },
  disabledButtonText: {
    color: themeColors.border,
  },
});
