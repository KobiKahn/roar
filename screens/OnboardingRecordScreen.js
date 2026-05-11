import React from 'react';
import {
  Alert,
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';

import { getUserProgress } from '../utils/storage.js';
import {
  getLocalizedRecordingQuote,
  getRandomBaseQuote,
  splitQuoteAndAuthor,
} from '../utils/recordPrompts.js';
import { t } from '../utils/language.js';
import { useAppTheme } from '../components/AppTheme.js';
import { colors as themeColors } from '../theme/colors.js';

const recordingOptions = {
  ...RecordingPresets.HIGH_QUALITY,
  isMeteringEnabled: true,
};
const speakingMeteringThreshold = -50;

function getMeteringPower(metering) {
  if (typeof metering !== 'number') {
    return 0.35;
  }

  return Math.min(1, Math.max(0.12, (metering + 60) / 60));
}

function buildRecordingStats(samples, startedAt, stoppedAt) {
  const durationSeconds = Math.max(0, (stoppedAt - startedAt) / 1000);
  const usableSamples = samples.filter((sample) => typeof sample === 'number' && Number.isFinite(sample));
  const sampleCount = usableSamples.length;
  const averageMetering = sampleCount
    ? usableSamples.reduce((total, sample) => total + sample, 0) / sampleCount
    : -160;
  const peakMetering = sampleCount ? Math.max(...usableSamples) : -160;
  const quietestMetering = sampleCount ? Math.min(...usableSamples) : -160;
  const voicedSamples = usableSamples.filter((sample) => sample > speakingMeteringThreshold).length;

  return {
    durationSeconds,
    averageMetering,
    peakMetering,
    dynamicRange: peakMetering - quietestMetering,
    sampleCount,
    voicedRatio: sampleCount ? voicedSamples / sampleCount : 0,
  };
}

export default function OnboardingRecordScreen({ navigation }) {
  const { colors } = useAppTheme();
  const audioRecorder = useAudioRecorder(recordingOptions);
  const recorderState = useAudioRecorderState(audioRecorder, 100);
  const dashAnimations = React.useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;
  const latestMetering = React.useRef(recorderState.metering);
  const meteringSamples = React.useRef([]);
  const recordingStartedAt = React.useRef(0);
  const animationLoops = React.useRef([]);
  const isAnimatingDashes = React.useRef(false);
  const [baseQuote] = React.useState(getRandomBaseQuote);
  const [selectedLanguage, setSelectedLanguage] = React.useState('english');
  const [isBusy, setIsBusy] = React.useState(false);

  const isRecording = recorderState.isRecording;
  const quote = React.useMemo(
    () => getLocalizedRecordingQuote(baseQuote, selectedLanguage),
    [baseQuote, selectedLanguage]
  );
  const { quoteText, author } = React.useMemo(() => splitQuoteAndAuthor(quote), [quote]);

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
    latestMetering.current = recorderState.metering;

    if (isRecording && typeof recorderState.metering === 'number' && Number.isFinite(recorderState.metering)) {
      meteringSamples.current.push(recorderState.metering);
    }
  }, [isRecording, recorderState.metering]);

  React.useEffect(() => {
    isAnimatingDashes.current = isRecording;
    animationLoops.current.forEach((animation) => animation.stop());
    animationLoops.current = [];

    if (!isRecording) {
      dashAnimations.forEach((animation) => {
        Animated.timing(animation, {
          toValue: 0,
          duration: 180,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }).start();
      });

      return undefined;
    }

    dashAnimations.forEach((animation, index) => {
      const animateDash = () => {
        const power = getMeteringPower(latestMetering.current);
        const direction = index % 2 === 0 ? -1 : 1;
        const offset = direction * power * (10 + index * 6);

        const loop = Animated.sequence([
          Animated.timing(animation, {
            toValue: offset,
            duration: 150 + index * 18,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(animation, {
            toValue: -offset,
            duration: 150 + index * 18,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ]);

        animationLoops.current[index] = loop;
        loop.start(({ finished }) => {
          if (finished && isAnimatingDashes.current) {
            animateDash();
          }
        });
      };

      animateDash();
    });

    return () => {
      isAnimatingDashes.current = false;
      animationLoops.current.forEach((animation) => animation.stop());
      animationLoops.current = [];
    };
  }, [dashAnimations, isRecording]);

  const startRecording = async () => {
    try {
      setIsBusy(true);

      const permission = await AudioModule.requestRecordingPermissionsAsync();

      if (!permission.granted) {
        Alert.alert('Microphone permission needed', 'ROAR needs microphone access to record your voice.');
        return;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });
      await audioRecorder.prepareToRecordAsync();
      meteringSamples.current = [];
      recordingStartedAt.current = Date.now();
      audioRecorder.record();
    } catch (error) {
      Alert.alert('Recording failed', 'Something went wrong while starting the microphone.');
    } finally {
      setIsBusy(false);
    }
  };

  const stopRecording = async () => {
    try {
      setIsBusy(true);
      await audioRecorder.stop();

      if (!audioRecorder.uri) {
        Alert.alert('Recording unavailable', 'The recording did not save correctly. Please try again.');
        return;
      }

      navigation.navigate('Analyze', {
        recordingUri: audioRecorder.uri,
        quote,
        quoteText,
        returnRoute: 'OnboardingRecord',
        recordingStats: buildRecordingStats(
          meteringSamples.current,
          recordingStartedAt.current || Date.now(),
          Date.now()
        ),
      });
    } catch (error) {
      Alert.alert('Recording failed', 'Something went wrong while saving the recording.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleRecordPress = () => {
    if (isBusy) {
      return;
    }

    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>ROAR Voice Analyzer</Text>

      <View style={styles.dashRow}>
        {dashAnimations.map((animation, index) => (
          <Animated.View
            key={index}
            style={[
              styles.dash,
              {
                  backgroundColor: colors.accentSoft,
                  transform: [{ translateY: animation }],
              },
            ]}
          />
        ))}
      </View>

      <View style={[styles.quoteBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.quoteLabel, { color: colors.muted }]}>{t(selectedLanguage, 'quoteLabel')}</Text>
        <Text style={[styles.quoteText, { color: colors.text }]}>{quoteText}</Text>
        {author ? <Text style={[styles.quoteAuthor, { color: colors.accentSoft }]}>{author}</Text> : null}
      </View>

      <TouchableOpacity style={[styles.button, { backgroundColor: colors.accent }]} onPress={handleRecordPress}>
        {isRecording ? (
          <View style={styles.pauseIcon}>
            <View style={styles.pauseBar} />
            <View style={styles.pauseBar} />
          </View>
        ) : (
          <View style={styles.recordIcon} />
        )}
        <Text style={styles.buttonText}>{isRecording ? 'STOP' : 'Record'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: themeColors.background,
  },
  dashRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    height: 72,
    marginBottom: 50,
  },
  dash: {
    width: 52,
    height: 10,
    borderRadius: 5,
    backgroundColor: themeColors.accentSecondary,
  },
  quoteBox: {
    width: '100%',
    minHeight: 150,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 22,
    marginBottom: 28,
    borderRadius: 8,
    backgroundColor: themeColors.card,
    borderColor: themeColors.border,
    borderWidth: 1,
  },
  title: {
    color: themeColors.textPrimary,
    fontSize: 36,
    fontWeight: '800',
    lineHeight: 43,
    marginBottom: 150,
    textAlign: 'center',
  },
  quoteLabel: {
    color: themeColors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 15,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  quoteText: {
    color: themeColors.textPrimary,
    fontSize: 22,
    fontWeight: '600',
    lineHeight: 31,
    textAlign: 'center',
  },
  quoteAuthor: {
    color: themeColors.accentSecondary,
    fontSize: 18,
    fontWeight: '500',
    lineHeight: 25,
    marginTop: 8,
    textAlign: 'center',
  },
  button: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    minWidth: 140,
    paddingHorizontal: 26,
    borderRadius: 8,
    backgroundColor: themeColors.accent,
  },
  buttonText: {
    color: themeColors.background,
    fontSize: 16,
    fontWeight: '700',
  },
  recordIcon: {
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: themeColors.danger,
  },
  pauseIcon: {
    width: 13,
    height: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pauseBar: {
    width: 4,
    height: 14,
    borderRadius: 2,
    backgroundColor: themeColors.background,
  },
});
