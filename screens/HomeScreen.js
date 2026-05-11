import React from 'react';
import { Image, View, Text, StyleSheet, TouchableOpacity } from 'react-native';

import { useAppTheme } from '../components/AppTheme.js';
import { colors as themeColors } from '../theme/colors.js';

export default function HomeScreen({ navigation }) {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Image source={require('../assets/App-icon.png')} style={{width:400, height:400}} />
      {/* <Text style={[styles.title, { color: colors.text }]}>ROAR</Text> */}

      <Text style={[styles.subtitle, { color: colors.muted }]}>
        Train your voice to sound deeper, calmer, and more powerful. Build confidence, command attention, and become someone people respect.
      </Text>

      <TouchableOpacity 
        style={[styles.button, { backgroundColor: colors.accent }]}
        onPress={() => navigation.navigate('OnboardingRecord')}
      >
        <Text style={[styles.buttonText, { color: colors.buttonText }]}>Start Training</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: themeColors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  appIcon: {
    width: 148,
    height: 148,
    borderRadius: 34,
    marginBottom: 24,
  },

  title: {
    color: themeColors.textPrimary,
    fontSize: 50,
    fontWeight: 'bold',
    marginBottom: 28,
  },

  subtitle: {
    color: themeColors.textSecondary,
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 34,
  },

  button: {
    backgroundColor: themeColors.textSecondary,
    paddingVertical: 20,
    paddingHorizontal: 40,
    borderRadius: 35,
    marginTop: 28,
  },
  buttonText: {
    color: themeColors.background,
    fontSize: 20,
    fontWeight: '600',
  }
});
