import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useAppTheme } from '../components/AppTheme.js';
import { colors as themeColors } from '../theme/colors.js';

const premiumFeatures = [
  {
    title: 'Personalized voice-depth training',
    description: 'Exercises built around your current voice range and daily progress.',
  },
  {
    title: 'Daily 5-minute vocal routines',
    description: 'Quick sessions for depth, breath control, and stronger projection.',
  },
  {
    title: 'Advanced progress tracking',
    description: 'Follow your Hz, pace, consistency, and control as your voice improves.',
  },
  {
    title: 'Premium analysis insights',
    description: 'Clear feedback after recordings so every session has a purpose.',
  },
  {
    title: 'Confidence and projection coaching',
    description: 'Learn to sound calmer, stronger, and more commanding in real life.',
  },
];

function getCloseRoute(routeName) {
  if (routeName === 'Analyze' || routeName === 'Record') {
    return 'Training';
  }

  return routeName || 'Training';
}

export default function PaymentScreen({ navigation, route, isPremium = false }) {
  const { colors } = useAppTheme();
  const closeRoute = getCloseRoute(route?.params?.returnRoute);

  React.useEffect(() => {
    if (isPremium) {
      navigation.navigate(closeRoute);
    }
  }, [closeRoute, isPremium, navigation]);

  const handleContinue = () => {
    Alert.alert('Premium unlock', 'Payments are not connected yet. This screen is ready for the future premium flow.', [
      { text: 'OK', style: 'cancel' },
    ]);
  };

  if (isPremium) {
    return <View style={[styles.container, { backgroundColor: colors.background }]} />;
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => navigation.navigate(closeRoute)}
      >
        <Text style={styles.closeButtonText}>X</Text>
      </TouchableOpacity>

      <Text style={[styles.title, { color: colors.text }]}>Unlock Premium</Text>
      <Text style={[styles.subtitle, { color: colors.muted }]}>
        Get the full Roar training system with daily routines, advanced exercises, and deeper voice insights.
      </Text>

      <View style={styles.featuresBox}>
        <Text style={styles.sectionTitle}>Premium Features</Text>
        {premiumFeatures.map((feature) => (
          <View key={feature.title} style={styles.featureRow}>
            <View style={styles.featureCheck}>
              <Text style={styles.featureCheckText}>✓</Text>
            </View>
            <View style={styles.featureCopy}>
              <Text style={styles.featureTitle}>{feature.title}</Text>
              <Text style={styles.featureDescription}>{feature.description}</Text>
            </View>
          </View>
        ))}
      </View>

      <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
        <Text style={styles.continueButtonText}>Continue</Text>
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
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: 84,
    paddingBottom: 28,
    minHeight: '100%',
  },
  closeButton: {
    position: 'absolute',
    top: 48,
    left: 18,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.38,
  },
  closeButtonText: {
    color: themeColors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  title: {
    color: themeColors.textPrimary,
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 38,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    color: themeColors.textSecondary,
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 21,
    marginBottom: 20,
    textAlign: 'center',
  },
  featuresBox: {
    width: '100%',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
    marginBottom: 16,
    borderRadius: 8,
    backgroundColor: themeColors.card,
    borderColor: themeColors.border,
    borderWidth: 1,
  },
  sectionTitle: {
    color: themeColors.textPrimary,
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 13,
    textAlign: 'center',
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 11,
  },
  featureCheck: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    borderRadius: 10,
    backgroundColor: themeColors.accent,
  },
  featureCheckText: {
    color: themeColors.background,
    fontSize: 11,
    fontWeight: '900',
  },
  featureCopy: {
    flex: 1,
  },
  featureTitle: {
    color: themeColors.textPrimary,
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 18,
  },
  featureDescription: {
    color: themeColors.textSecondary,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    marginTop: 2,
  },
  continueButton: {
    width: '100%',
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: themeColors.accent,
  },
  continueButtonText: {
    color: themeColors.background,
    fontSize: 17,
    fontWeight: '800',
  },
});
