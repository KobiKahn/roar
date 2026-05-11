import React from 'react';
import {
  Alert,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { getUserProgress, updateUserProgress } from '../utils/storage.js';
import { getRankProgress } from '../utils/progression.js';
import { languageOptions } from '../utils/language.js';
import { useAppTheme } from '../components/AppTheme.js';
import { colors as themeColors, dayColors } from '../theme/colors.js';

export default function ProfileScreen({ navigation, isPremium = false }) {
  const { isNightMode, setIsNightMode } = useAppTheme();
  const [feedback, setFeedback] = React.useState('');
  const [selectedLanguage, setSelectedLanguage] = React.useState('english');
  const [userProgress, setUserProgress] = React.useState(null);
  const [isLanguageModalVisible, setIsLanguageModalVisible] = React.useState(false);
  const pageStyles = isNightMode ? styles : dayStyles;
  const languageLabel = languageOptions.find((language) => language.value === selectedLanguage)?.label || 'English';
  const rankProgress = getRankProgress(userProgress?.xp || 0);

  useFocusEffect(
    React.useCallback(() => {
    let isMounted = true;

    getUserProgress()
      .then((progress) => {
        if (isMounted) {
          setUserProgress(progress);
          setSelectedLanguage(progress.selectedLanguage || 'english');
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
    }, [])
  );

  const handleSendFeedback = async () => {
    const trimmedFeedback = feedback.trim();

    if (!trimmedFeedback) {
      Alert.alert('Feedback empty', 'Write a short message before sending.');
      return;
    }

    const subject = encodeURIComponent('Roar App Feedback');
    const body = encodeURIComponent(trimmedFeedback);
    const emailUrl = `mailto:solodojo.dev@gmail.com?subject=${subject}&body=${body}`;

    try {
      const canOpenEmail = await Linking.canOpenURL(emailUrl);

      if (!canOpenEmail) {
        Alert.alert('Email app unavailable', 'Please email solodojo.dev@gmail.com directly.');
        return;
      }

      await Linking.openURL(emailUrl);
      setFeedback('');
    } catch (error) {
      Alert.alert('Could not open email', 'Please email solodojo.dev@gmail.com directly.');
    }
  };
  const handleSelectLanguage = async (language) => {
    setSelectedLanguage(language.value);
    setIsLanguageModalVisible(false);

    try {
      const progress = await updateUserProgress({ selectedLanguage: language.value });
      setUserProgress(progress);
    } catch (error) {
      Alert.alert('Language not saved', 'Please try again.');
    }
  };

  return (
    <>
      <ScrollView
        style={[styles.container, pageStyles.container]}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
      <Text style={[styles.title, pageStyles.title]}>Profile</Text>

      <View style={[styles.rankCard, pageStyles.card]}>
        <Text style={styles.label}>Current Roar Level</Text>
        <Text style={[styles.rankText, pageStyles.text]}>{userProgress?.rank || 'Fox'}</Text>
        <Text style={[styles.rankDetail, pageStyles.muted]}>
          {rankProgress.nextRank ? `${userProgress?.xp || 0} XP toward ${rankProgress.nextRank.name}` : 'Max rank unlocked'}
        </Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${rankProgress.progress * 100}%` }]} />
        </View>
      </View>

      {!isPremium ? (
        <TouchableOpacity
          style={styles.premiumButton}
          onPress={() => navigation.navigate('Payment', { returnRoute: 'Profile' })}
        >
          <Text style={styles.premiumButtonText}>Go Premium</Text>
        </TouchableOpacity>
      ) : null}

      <View style={[styles.settingsCard, pageStyles.card]}>
        <TouchableOpacity style={styles.settingRow} onPress={() => setIsLanguageModalVisible(true)}>
          <Text style={[styles.settingText, pageStyles.text]}>Change App Language</Text>
          <Text style={styles.settingValue}>{languageLabel}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => Alert.alert('Notifications', 'Reminder settings will be available soon.')}
        >
          <Text style={[styles.settingText, pageStyles.text]}>Notifications</Text>
          <Text style={styles.settingValue}>Off</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => Alert.alert('App Icon', 'Alternate app icons will be available soon.')}
        >
          <Text style={[styles.settingText, pageStyles.text]}>App Icon</Text>
          <Text style={styles.settingValue}>Roar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => Alert.alert('Rate Roar', 'App Store rating will be connected before launch.')}
        >
          <Text style={[styles.settingText, pageStyles.text]}>Rate Roar</Text>
          <Text style={styles.settingValue}>Review</Text>
        </TouchableOpacity>

        <View style={[styles.settingRow, styles.lastSettingRow]}>
          <View>
            <Text style={[styles.settingText, pageStyles.text]}>Day / Night Mode</Text>
            <Text style={[styles.settingHint, pageStyles.muted]}>{isNightMode ? 'Night mode' : 'Day mode'}</Text>
          </View>
          <Switch
            value={isNightMode}
            onValueChange={setIsNightMode}
            trackColor={{ false: themeColors.accentSecondary, true: themeColors.accent }}
            thumbColor={isNightMode ? themeColors.textPrimary : themeColors.background}
          />
        </View>
      </View>

      <View style={[styles.feedbackBox, pageStyles.card]}>
        <Text style={[styles.feedbackTitle, pageStyles.text]}>Send us feedback!</Text>
        <View style={styles.feedbackRow}>
          <TextInput
            style={[styles.feedbackInput, pageStyles.feedbackInput]}
            value={feedback}
            onChangeText={setFeedback}
            placeholder="Tell us what to improve..."
            placeholderTextColor={isNightMode ? themeColors.textSecondary : dayColors.textSecondary}
            multiline
          />
          <TouchableOpacity style={styles.sendButton} onPress={handleSendFeedback}>
            <Text style={styles.sendButtonText}>Send</Text>
          </TouchableOpacity>
        </View>
      </View>
      </ScrollView>

      <Modal
        visible={isLanguageModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsLanguageModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.languageModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Training Language</Text>
              <TouchableOpacity style={styles.modalCloseButton} onPress={() => setIsLanguageModalVisible(false)}>
                <Text style={styles.modalCloseText}>X</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.languageList} showsVerticalScrollIndicator={false}>
              {languageOptions.map((language) => {
                const isSelected = selectedLanguage === language.value;

                return (
                  <TouchableOpacity
                    key={language.value}
                    style={[styles.languageOption, isSelected && styles.selectedLanguageOption]}
                    onPress={() => handleSelectLanguage(language)}
                  >
                    <Text style={[styles.languageText, isSelected && styles.selectedLanguageText]}>
                      {language.label}
                    </Text>
                    {isSelected ? <Text style={styles.languageCheck}>Selected</Text> : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: themeColors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 62,
    paddingBottom: 28,
  },
  title: {
    color: themeColors.textPrimary,
    fontSize: 34,
    fontWeight: '900',
    marginBottom: 18,
  },
  rankCard: {
    padding: 20,
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: themeColors.card,
    borderColor: themeColors.border,
    borderWidth: 1,
    shadowColor: themeColors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  label: {
    color: themeColors.textSecondary,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  rankText: {
    color: themeColors.textPrimary,
    fontSize: 42,
    fontWeight: '900',
    lineHeight: 50,
    marginTop: 6,
  },
  rankDetail: {
    color: themeColors.textSecondary,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 14,
  },
  progressTrack: {
    height: 8,
    overflow: 'hidden',
    borderRadius: 4,
    backgroundColor: themeColors.border,
  },
  progressFill: {
    width: '72%',
    height: '100%',
    borderRadius: 4,
    backgroundColor: themeColors.accent,
  },
  premiumButton: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: themeColors.accent,
  },
  premiumButtonText: {
    color: themeColors.background,
    fontSize: 14,
    fontWeight: '900',
  },
  settingsCard: {
    borderRadius: 12,
    backgroundColor: themeColors.card,
    borderColor: themeColors.border,
    borderWidth: 1,
    marginBottom: 14,
    overflow: 'hidden',
  },
  settingRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomColor: themeColors.border,
    borderBottomWidth: 1,
  },
  lastSettingRow: {
    borderBottomWidth: 0,
  },
  settingText: {
    color: themeColors.textPrimary,
    fontSize: 14,
    fontWeight: '800',
  },
  settingValue: {
    color: themeColors.textSecondary,
    fontSize: 12,
    fontWeight: '800',
  },
  settingHint: {
    color: themeColors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 3,
  },
  feedbackBox: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: themeColors.card,
    borderColor: themeColors.border,
    borderWidth: 1,
  },
  feedbackTitle: {
    color: themeColors.textPrimary,
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 10,
  },
  feedbackRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  feedbackInput: {
    flex: 1,
    minHeight: 44,
    maxHeight: 88,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    color: themeColors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    backgroundColor: themeColors.cardSecondary,
    borderColor: themeColors.border,
    borderWidth: 1,
  },
  sendButton: {
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: themeColors.accent,
  },
  sendButtonText: {
    color: themeColors.background,
    fontSize: 12,
    fontWeight: '900',
  },
  text: {
    color: themeColors.textPrimary,
  },
  muted: {
    color: themeColors.textSecondary,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
    backgroundColor: themeColors.overlay,
  },
  languageModal: {
    maxHeight: '72%',
    padding: 16,
    borderRadius: 12,
    backgroundColor: themeColors.card,
    borderColor: themeColors.border,
    borderWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modalTitle: {
    color: themeColors.textPrimary,
    fontSize: 19,
    fontWeight: '900',
  },
  modalCloseButton: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    backgroundColor: themeColors.border,
  },
  modalCloseText: {
    color: themeColors.accentSecondary,
    fontSize: 12,
    fontWeight: '900',
  },
  languageList: {
    maxHeight: 380,
  },
  languageOption: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    marginBottom: 8,
    borderRadius: 10,
    backgroundColor: themeColors.cardSecondary,
    borderColor: themeColors.border,
    borderWidth: 1,
  },
  selectedLanguageOption: {
    backgroundColor: themeColors.cardSecondary,
    borderColor: themeColors.accent,
  },
  languageText: {
    color: themeColors.textPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  selectedLanguageText: {
    color: themeColors.accentSecondary,
  },
  languageCheck: {
    color: themeColors.accent,
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
});

const dayStyles = StyleSheet.create({
  container: {
    backgroundColor: dayColors.background,
  },
  card: {
    backgroundColor: dayColors.card,
    borderColor: dayColors.border,
  },
  title: {
    color: themeColors.card,
  },
  muted: {
    color: dayColors.textSecondary,
  },
  text: {
    color: themeColors.card,
  },
  feedbackInput: {
    color: themeColors.card,
    backgroundColor: dayColors.cardSecondary,
    borderColor: dayColors.border,
  },
});
