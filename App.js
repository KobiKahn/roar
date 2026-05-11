import React from 'react';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';


import HomeScreen from './screens/HomeScreen.js';
import OnboardingRecordScreen from './screens/OnboardingRecordScreen.js';
import AnalyzeScreen from './screens/AnalyzeScreen.js';
import PaymentScreen from './screens/PaymentScreen.js';
import ProfileScreen from './screens/ProfileScreen.js';
import ProgressScreen from './screens/ProgressScreen.js';
import RecordScreen from './screens/RecordScreen.js';
import TrainingScreen from './screens/TrainingScreen.js';
import ExerciseScreen from './screens/ExerciseScreen.js';
import { AppThemeProvider, useAppTheme } from './components/AppTheme.js';
import { XpToastProvider } from './components/XpToast.js';
import { colors as themeColors } from './theme/colors.js';

const Stack = createNativeStackNavigator();
const IS_PREMIUM_TEST_USER = false;
const visibleRoutes = [
  { name: 'Training', label: 'Train', component: TrainingScreen },
  { name: 'Record', label: 'Record', component: RecordScreen },
  { name: 'Progress', label: 'Progress', component: ProgressScreen },
  { name: 'Profile', label: 'Profile', component: ProfileScreen },
];

function createVisibleScreen(ScreenComponent, routeName) {
  return function WrappedScreen(props) {
    const { navigation } = props;
    const { colors } = useAppTheme();
    const currentIndex = visibleRoutes.findIndex((route) => route.name === routeName);

    return (
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
        <ScreenComponent {...props} isPremium={IS_PREMIUM_TEST_USER} />
      </View>
      <View style={[styles.navBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
          {visibleRoutes.map((route, index) => {
            const isActive = route.name === routeName;

            return (
              <TouchableOpacity
                key={route.name}
                style={[
                  styles.navButton,
                  isActive && styles.activeNavButton,
                  isActive && { backgroundColor: colors.elevated, borderColor: colors.accent },
                ]}
                onPress={() => {
                  if (isActive) {
                    return;
                  }

                  navigation.navigate(route.name, {
                    animationDirection: index > currentIndex ? 'right' : 'left',
                  });
                }}
              >
                <Text style={[styles.navText, { color: colors.muted }, isActive && styles.activeNavText, isActive && { color: colors.text }]}>{route.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        </View>
    );
  };
}

export default function App() {
  const TrainingNAV = React.useMemo(() => createVisibleScreen(TrainingScreen, 'Training'), []);
  const RecordNAV = React.useMemo(() => createVisibleScreen(RecordScreen, 'Record'), []);
  const ProgressNAV = React.useMemo(() => createVisibleScreen(ProgressScreen, 'Progress'), []);
  const ProfileNAV = React.useMemo(() => createVisibleScreen(ProfileScreen, 'Profile'), []);
  const AnalyzeWithPremium = React.useCallback(
    (props) => <AnalyzeScreen {...props} isPremium={IS_PREMIUM_TEST_USER} />,
    []
  );
  const PaymentWithPremium = React.useCallback(
    (props) => <PaymentScreen {...props} isPremium={IS_PREMIUM_TEST_USER} />,
    []
  );

  return (
    <View style={styles.appShell}>
      <AppThemeProvider>
        <XpToastProvider>
          <NavigationContainer>
            <Stack.Navigator
              initialRouteName="Home"
              screenOptions={({ route }) => ({
                headerShown: false,
                animation: route.params?.animationDirection === 'left' ? 'slide_from_left' : 'slide_from_right',
              })}
            >
          <Stack.Screen
            name="Home"
            component={HomeScreen}
          />
          <Stack.Screen
            name="Record"
            component={RecordNAV}
          />
          <Stack.Screen
            name="OnboardingRecord"
            component={OnboardingRecordScreen}
          />
          <Stack.Screen
            name="Analyze"
            component={AnalyzeWithPremium}
          />
          <Stack.Screen
            name="Payment"
            component={PaymentWithPremium}
          />
          <Stack.Screen
            name="Training"
            component={TrainingNAV}
          />
          <Stack.Screen
            name="Exercise"
            component={ExerciseScreen}
          />

          <Stack.Screen
            name="Progress"
            component={ProgressNAV}
          />
          <Stack.Screen
            name="Profile"
            component={ProfileNAV}
          />
          
            </Stack.Navigator>
          </NavigationContainer>
        </XpToastProvider>
      </AppThemeProvider>

    </View>

  );
}

const styles = StyleSheet.create({
  appShell: {
    flex: 1,
  },
  navBar: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 12,
    backgroundColor: themeColors.card,
    borderTopColor: themeColors.border,
    borderTopWidth: 1,
  },
  navButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    borderColor: 'transparent',
    borderWidth: 1,
  },
  activeNavButton: {
    borderColor: themeColors.accent,
    backgroundColor: themeColors.cardSecondary,
  },
  navText: {
    color: themeColors.accentSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  activeNavText: {
    color: themeColors.textPrimary,
    fontWeight: '900',
  },
});
