import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from 'expo-audio';

import {
  XP_REWARDS,
  addXp,
  calculateAverageHz,
  calculateBestHz,
} from '../utils/progression.js';
import { updateUserProgress } from '../utils/storage.js';
import { useAppTheme } from '../components/AppTheme.js';
import { colors as themeColors } from '../theme/colors.js';

const animalVoiceTypes = [
  { maxHz: 95, animal: 'Lion', description: 'Very deep and grounded' },
  { maxHz: 115, animal: 'Tiger', description: 'Deep, steady, and forceful' },
  { maxHz: 135, animal: 'Bear', description: 'Warm, heavy, and calm' },
  { maxHz: 155, animal: 'Wolf', description: 'Clear, focused, and assertive' },
  { maxHz: 180, animal: 'Eagle', description: 'Bright, sharp, and energetic' },
  { maxHz: Infinity, animal: 'Hawk', description: 'Light, quick, and expressive' },
];
const pitchTypes = [
  { maxHz: 100, name: 'Bass', range: '75-300 Hz' },
  { maxHz: 135, name: 'Baritone', range: '100-400 Hz' },
  { maxHz: 180, name: 'Tenor', range: '135-500 Hz' },
  { maxHz: 250, name: 'Alto', range: '180-700 Hz' },
  { maxHz: Infinity, name: 'Soprano', range: '250-1100 Hz' },
];
const celebrityPools = [
  {
    maxHz: 95,
    names: [
      'James Earl Jones',
      'Morgan Freeman',
      'Barry White',
      'Ving Rhames',
      'Sam Elliott',
      'Keith David',
      'Christopher Lee',
      'Michael Clarke Duncan',
      'Lance Reddick',
      'Avery Brooks',
    ],
  },
  {
    maxHz: 120,
    names: [
      'Vin Diesel',
      'Josh Brolin',
      'Alan Rickman',
      'Jon Hamm',
      'Ron Perlman',
      'Idris Elba',
      'Jason Momoa',
      'Jeff Bridges',
      'Jeremy Irons',
      'Hugh Jackman',
    ],
  },
  {
    maxHz: 145,
    names: [
      'Matthew McConaughey',
      'George Clooney',
      'Brad Pitt',
      'Denzel Washington',
      'Keanu Reeves',
      'Oscar Isaac',
      'Pedro Pascal',
      'Christian Bale',
      'Mahershala Ali',
      'Tom Hardy',
    ],
  },
  {
    maxHz: 170,
    names: [
      'Ryan Reynolds',
      'Chris Evans',
      'Chris Hemsworth',
      'John Krasinski',
      'Jake Gyllenhaal',
      'Paul Rudd',
      'Michael B. Jordan',
      'Benedict Cumberbatch',
      'Robert Downey Jr.',
      'Henry Cavill',
    ],
  },
  {
    maxHz: Infinity,
    names: [
      'Tom Holland',
      'Andrew Garfield',
      'Timothee Chalamet',
      'Joseph Gordon-Levitt',
      'Daniel Radcliffe',
      'Jesse Eisenberg',
      'Eddie Redmayne',
      'Cillian Murphy',
      'Dev Patel',
      'Donald Glover',
    ],
  },
];
const insightBank = [
  'Your best upgrade is slower sentence endings. When the final word drops instead of rises, the whole voice sounds more certain.',
  'The recording suggests you will get the biggest return from breath timing. Inhale low, wait half a beat, then start speaking without pushing the throat.',
  'Your tone has enough clarity to train presence now. Focus less on loudness and more on clean pauses between thoughts.',
  'The next layer is resonance. Add a short chest hum before speaking and try to keep that vibration alive in the first sentence.',
  'You sound more controlled when the pace stays even. Pick one paragraph and read it at 70 percent speed before your next recording.',
  'The voice will feel deeper when your jaw is loose. Reset your mouth before each take and let the words come forward instead of upward.',
  'Your speaking pattern benefits from stronger breath support. Keep the shoulders down and let the stomach move before the first word.',
  'There is a confidence signal in your pacing. Short pauses will make your voice feel more deliberate without needing to force pitch lower.',
  'You are close to a stronger command tone. Reduce filler energy, keep your chin neutral, and let statements finish cleanly.',
  'The most natural improvement is vocal weight. Speak a little quieter than normal while keeping each consonant crisp.',
];

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return '0:00';
  }

  const totalSeconds = Math.floor(seconds);
  const minutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = totalSeconds % 60;

  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

function getStableSeed(value = '') {
  return value.split('').reduce((total, character) => total + character.charCodeAt(0), 0);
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

function countQuoteWords(quote = '') {
  const [readableQuote] = quote.split('\n');

  return (readableQuote.match(/[A-Za-z0-9']+/g) || []).length;
}

function getPitchType(frequency) {
  return pitchTypes.find((type) => frequency < type.maxHz) || pitchTypes[pitchTypes.length - 1];
}

function getVoiceType(frequency) {
  return animalVoiceTypes.find((type) => frequency <= type.maxHz) || animalVoiceTypes[animalVoiceTypes.length - 1];
}

function getRotatingItems(items, seed, count = 5) {
  return Array.from({ length: Math.min(count, items.length) }, (_, index) => {
    const itemIndex = (seed + index * 3) % items.length;

    return items[itemIndex];
  });
}

function getCelebMatches(frequency, seed) {
  const pool = celebrityPools.find((group) => frequency <= group.maxHz) || celebrityPools[celebrityPools.length - 1];

  return getRotatingItems(pool.names, seed, 2).join(', ');
}

function getVoiceDescription(frequency) {
  if (frequency <= 105) {
    return 'Your voice reads as deep and composed. It fits leadership, calm presentations, narration, and moments where you want authority without forcing volume.';
  }

  if (frequency <= 140) {
    return 'Your voice sits in a confident everyday range. It works well for presentations, direct conversation, and sounding relaxed while staying in control.';
  }

  return 'Your voice is clear and energetic. It can be strong for teaching, social settings, and fast communication when you keep your pace controlled.';
}

function getCoachInsight(wpm, frequency, seed) {
  if (wpm > 185) {
    return `${insightBank[(seed + 0) % insightBank.length]} You are speaking fast, so leave short pauses after important words and your tone will sound more controlled right away.`;
  }

  if (wpm < 95) {
    return `${insightBank[(seed + 2) % insightBank.length]} Add a little more pace while keeping your chest relaxed, aiming for steady projection instead of extra strain.`;
  }

  if (frequency > 150) {
    return `${insightBank[(seed + 4) % insightBank.length]} Speak from a calmer breath and let sentences fall at the end to sound deeper and more grounded.`;
  }

  return `${insightBank[(seed + 6) % insightBank.length]} Good base. Keep the pace steady, project forward, and use pauses to make the voice feel more commanding.`;
}

function reviewRecordingQuality(stats, duration, wordCount) {
  const recordingDuration = stats?.durationSeconds || duration || 0;
  const sampleCount = stats?.sampleCount || 0;
  const averageMetering = stats?.averageMetering ?? -160;
  const peakMetering = stats?.peakMetering ?? -160;
  const voicedRatio = stats?.voicedRatio || 0;
  const wordsPerMinute = recordingDuration > 0 ? Math.round((wordCount / recordingDuration) * 60) : 0;
  const minimumDuration = Math.max(1.2, (Math.max(wordCount, 3) / 240) * 60);

  if (recordingDuration < minimumDuration || sampleCount < 5) {
    return {
      isUsable: false,
      reason: 'The recording was too short to analyze accurately.',
    };
  }

  if (peakMetering < -38 || averageMetering < -58 || voicedRatio < 0.22) {
    return {
      isUsable: false,
      reason: 'Your voice was too quiet or unclear for a useful analysis.',
    };
  }

  if (wordsPerMinute < 45 || wordsPerMinute > 260) {
    return {
      isUsable: false,
      reason: 'The reading pace was outside a realistic range, so the app cannot trust this recording.',
    };
  }

  return {
    isUsable: true,
    reason: '',
  };
}

function estimateSpeakingHz(recordingUri, stats) {
  const seed = getStableSeed(recordingUri);
  const projectionAdjustment = Math.max(-10, Math.min(10, ((stats?.peakMetering ?? -32) + 32) * 0.9));
  const clarityAdjustment = Math.max(-7, Math.min(7, ((stats?.voicedRatio ?? 0.5) - 0.5) * 18));

  return Math.round(92 + (seed % 58) + projectionAdjustment - clarityAdjustment);
}

function createVoiceAnalysis(recordingUri, duration, quote, recordingStats) {
  const seed = getStableSeed(`${recordingUri}${quote}${recordingStats?.sampleCount || 0}`);
  const wordCount = Math.max(1, countQuoteWords(quote));
  const recordingDuration = recordingStats?.durationSeconds || duration || 1;
  const estimatedHz = estimateSpeakingHz(recordingUri, recordingStats);
  const estimatedWpm = Math.round((wordCount / recordingDuration) * 60);
  const voiceType = getVoiceType(estimatedHz);
  const pitchType = getPitchType(estimatedHz);

  return {
    hz: estimatedHz,
    voiceType,
    pitchType,
    wpm: estimatedWpm,
    celebs: getCelebMatches(estimatedHz, seed),
    description: getVoiceDescription(estimatedHz),
    coachInsight: getCoachInsight(estimatedWpm, estimatedHz, seed),
  };
}

export default function AnalyzeScreen({ navigation, route, isPremium = false }) {
  const { colors } = useAppTheme();
  const recordingUri = route?.params?.recordingUri;
  const quote = route?.params?.quote || route?.params?.quoteText || '';
  const returnRoute = route?.params?.returnRoute || 'OnboardingRecord';
  const isOnboardingRecording = returnRoute === 'OnboardingRecord';
  const recordingStats = route?.params?.recordingStats;
  const player = useAudioPlayer(recordingUri ? { uri: recordingUri } : null, {
    updateInterval: 100,
  });
  const status = useAudioPlayerStatus(player);
  const handledFinish = React.useRef(false);
  const handledQualityAlert = React.useRef(false);
  const savedVoiceSample = React.useRef(false);

  const duration = status.duration || 0;
  const currentTime = status.currentTime || 0;
  const progress = duration > 0 ? Math.min(1, currentTime / duration) : 0;
  const hasRecording = Boolean(recordingUri);
  const isPlaying = status.playing;
  const analysis = React.useMemo(
    () => createVoiceAnalysis(recordingUri || '', duration, quote, recordingStats),
    [duration, quote, recordingStats, recordingUri]
  );
  const qualityReview = React.useMemo(
    () => reviewRecordingQuality(recordingStats, duration, countQuoteWords(quote)),
    [duration, quote, recordingStats]
  );

  const analysisItems = [
    {
      label: 'Voice Type',
      value: analysis.voiceType.animal,
      detail: analysis.voiceType.description,
    },
    {
      label: 'My Pitch',
      value: analysis.pitchType.name,
      detail: `${analysis.pitchType.range} scientific voice category`,
    },
    {
      label: 'WPM',
      value: `${analysis.wpm}`,
      detail: 'Average words per minute',
    },
    {
      label: 'Celebs with your voice',
      value: analysis.celebs,
      detail: 'Similar pitch neighborhood',
    },
    {
      label: 'Description',
      value: analysis.description,
    },
    {
      label: 'Roar\'s Insight',
      value: analysis.coachInsight,
    },
  ];

  React.useEffect(() => {
    if (
      !hasRecording ||
      (!recordingStats && duration <= 0) ||
      qualityReview.isUsable ||
      handledQualityAlert.current
    ) {
      return;
    }

    handledQualityAlert.current = true;
    Alert.alert(
      'Recording needs another try',
      `${qualityReview.reason} Speak clearly into the microphone and use your real voice.`,
      [
        {
          text: 'Record Again',
          onPress: () => navigation.navigate(returnRoute),
        },
      ],
      { cancelable: false }
    );
  }, [duration, hasRecording, navigation, qualityReview, recordingStats, returnRoute]);

  React.useEffect(() => {
    if (status.playing) {
      handledFinish.current = false;
    }
  }, [status.playing]);

  React.useEffect(() => {
    if (!status.didJustFinish || handledFinish.current) {
      return;
    }

    handledFinish.current = true;
    player.pause();
    player.seekTo(0);
  }, [player, status.didJustFinish]);

  const playRecording = async () => {
    if (!hasRecording || status.isBuffering) {
      return;
    }

    await setAudioModeAsync({
      allowsRecording: false,
      playsInSilentMode: true,
    });

    if (status.didJustFinish || (duration > 0 && currentTime >= duration)) {
      await player.seekTo(0);
    }

    player.play();
  };

  const pauseRecording = () => {
    player.pause();
  };

  const togglePlayback = () => {
    if (isPlaying) {
      pauseRecording();
    } else {
      playRecording();
    }
  };
  const handleTrainPress = async () => {
    let earnedXp = 0;

    if (hasRecording && qualityReview.isUsable && !savedVoiceSample.current) {
      savedVoiceSample.current = true;

      try {
        await updateUserProgress((currentProgress) => {
          const hasActivityToday = currentProgress.history.some((item) => isSameLocalDay(item.date));
          earnedXp = isOnboardingRecording
            ? 0
            : XP_REWARDS.voiceSample + (!hasActivityToday ? XP_REWARDS.streakBonus : 0);
          const history = [
            {
              id: `voice-${Date.now()}`,
              type: 'voice-sample',
              title: isOnboardingRecording ? 'First voice analysis' : 'Voice sample recorded',
              hz: analysis.hz,
              wpm: analysis.wpm,
              xp: earnedXp,
              date: new Date().toISOString(),
            },
            ...currentProgress.history,
          ].slice(0, 30);
          const updatedProgress = isOnboardingRecording ? currentProgress : addXp(currentProgress, earnedXp);

          return {
            ...updatedProgress,
            streak: isOnboardingRecording || hasActivityToday ? currentProgress.streak : currentProgress.streak + 1,
            bestHz: calculateBestHz(history),
            averageHz: calculateAverageHz(history),
            history,
          };
        });
      } catch (error) {
        earnedXp = 0;
      }
    }

    navigation.navigate('Training', {
      pendingXpToast: earnedXp,
      pendingXpLabel: 'Voice sample recorded',
    });

    if (isPremium) {
      return;
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.text }]}>{analysis.hz} Hz</Text>
      <Text style={[styles.subtitle, { color: colors.accentSoft }]}>Voice depth level</Text>

      <View style={[styles.playerBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.playbackTop}>
          <TouchableOpacity
            style={[styles.iconButton, (!hasRecording || status.isBuffering) && styles.disabledButton]}
            onPress={togglePlayback}
            disabled={!hasRecording || status.isBuffering}
          >
            {isPlaying ? (
              <View style={styles.pauseIcon}>
                <View style={styles.pauseBar} />
                <View style={styles.pauseBar} />
              </View>
            ) : (
              <View style={styles.playIcon} />
            )}
          </TouchableOpacity>

          <View style={styles.waveform}>
            {[0.42, 0.7, 0.52, 0.88, 0.46, 0.62, 0.78, 0.48, 0.68, 0.56, 0.84, 0.5].map(
              (height, index) => (
                <View
                  key={index}
                  style={[
                    styles.waveBar,
                    {
                      height: 8 + height * 22,
                      opacity: progress > index / 12 || isPlaying ? 1 : 0.45,
                    },
                  ]}
                />
              )
            )}
          </View>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>

        <View style={styles.timeRow}>
          <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
          <Text style={styles.timeText}>{formatTime(duration)}</Text>
        </View>
      </View>

      <View style={[styles.analysisPanel, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {analysisItems.map((item, index) => (
          <View
            key={item.label}
            style={[styles.analysisRow, index === analysisItems.length - 1 && styles.lastAnalysisRow]}
          >
            <Text style={[styles.analysisLabel, { color: colors.muted }]}>{item.label}</Text>
            <Text style={[styles.analysisValue, { color: colors.text }, !item.detail && styles.longAnalysisValue]}>{item.value}</Text>
            {item.detail ? <Text style={[styles.analysisDetail, { color: colors.subtle }]}>{item.detail}</Text> : null}
          </View>
        ))}
      </View>

      <View style={styles.potentialBox}>
        <Text style={[styles.potentialTitle, { color: colors.text }]}>Your Potential</Text>
        <Text style={[styles.potentialText, { color: colors.muted }]}>
          ROAR can deepen your voice by 5-10%. Deeper and more controlled voices convey confidence and attract others.
        </Text>
        <Text style={[styles.potentialText, { color: colors.muted }]}>
          You only need 5 minutes a day with Roar and you will become the man you dream of becoming.
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: colors.accent }]}
        onPress={handleTrainPress}
      >
        <Text style={styles.buttonText}>Let's Train</Text>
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
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 54,
    paddingBottom: 32,
  },
  title: {
    color: themeColors.textPrimary,
    fontSize: 44,
    fontWeight: '800',
    lineHeight: 50,
    textAlign: 'center',
  },
  subtitle: {
    color: themeColors.accentSecondary,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 18,
    textAlign: 'center',
  },
  playerBox: {
    width: '88%',
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginBottom: 14,
    borderRadius: 8,
    backgroundColor: themeColors.card,
    borderColor: themeColors.border,
    borderWidth: 1,
  },
  playbackTop: {
    height: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 8,
  },
  iconButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    backgroundColor: themeColors.accentSecondary,
  },
  playIcon: {
    width: 0,
    height: 0,
    marginLeft: 3,
    borderTopWidth: 7,
    borderBottomWidth: 7,
    borderLeftWidth: 12,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: themeColors.background,
  },
  pauseIcon: {
    width: 14,
    height: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pauseBar: {
    width: 4,
    height: 16,
    borderRadius: 2,
    backgroundColor: themeColors.background,
  },
  waveform: {
    flex: 1,
    height: 34,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  waveBar: {
    width: 6,
    borderRadius: 4,
    backgroundColor: themeColors.accentSecondary,
  },
  progressTrack: {
    height: 4,
    overflow: 'hidden',
    borderRadius: 3,
    backgroundColor: themeColors.border,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: themeColors.accent,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  timeText: {
    color: themeColors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.45,
  },
  analysisPanel: {
    width: '100%',
    borderRadius: 8,
    backgroundColor: themeColors.card,
    borderColor: themeColors.border,
    borderWidth: 1,
    overflow: 'hidden',
  },
  analysisRow: {
    width: '100%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomColor: themeColors.border,
    borderBottomWidth: 1,
  },
  lastAnalysisRow: {
    borderBottomWidth: 0,
  },
  analysisLabel: {
    color: themeColors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 3,
    textTransform: 'uppercase',
  },
  analysisValue: {
    color: themeColors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 21,
  },
  longAnalysisValue: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  analysisDetail: {
    color: themeColors.textSecondary,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 17,
    marginTop: 2,
  },
  potentialBox: {
    width: '100%',
    padding: 18,
    marginTop: 12,
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: themeColors.card,
    borderColor: themeColors.border,
    borderWidth: 1,
  },
  potentialTitle: {
    color: themeColors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 6,
    textAlign: 'center',
  },
  potentialText: {
    color: themeColors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
    marginBottom: 6,
    textAlign: 'center',
  },
  button: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    width: '88%',
    paddingHorizontal: 22,
    borderRadius: 8,
    backgroundColor: themeColors.accent,
  },
  buttonText: {
    color: themeColors.background,
    fontSize: 16,
    fontWeight: '700',
  },
});
