import React from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { colors as themeColors } from '../theme/colors.js';

const XpToastContext = React.createContext({
  showXpToast: () => {},
});

export function useXpToast() {
  return React.useContext(XpToastContext);
}

export function XpToastProvider({ children }) {
  const [message, setMessage] = React.useState('');
  const opacity = React.useRef(new Animated.Value(0)).current;
  const translateY = React.useRef(new Animated.Value(-14)).current;
  const hideTimer = React.useRef(null);

  const showXpToast = React.useCallback((xp, label = 'XP received') => {
    if (!xp) {
      return;
    }

    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
    }

    setMessage(`+${xp} XP  ${label}`);
    opacity.setValue(0);
    translateY.setValue(-14);

    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start();

    hideTimer.current = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: -14,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start(() => setMessage(''));
    }, 2000);
  }, [opacity, translateY]);

  React.useEffect(() => () => {
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
    }
  }, []);

  return (
    <XpToastContext.Provider value={{ showXpToast }}>
      <View style={styles.shell}>
        {children}
        {message ? (
          <Animated.View style={[styles.toast, { opacity, transform: [{ translateY }] }]}>
            <Text style={styles.toastText}>{message}</Text>
          </Animated.View>
        ) : null}
      </View>
    </XpToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
  },
  toast: {
    position: 'absolute',
    top: 52,
    left: 24,
    right: 24,
    zIndex: 999,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: themeColors.accent,
    borderColor: themeColors.accentSecondary,
    borderWidth: 1,
    shadowColor: themeColors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  toastText: {
    color: themeColors.background,
    fontSize: 15,
    fontWeight: '900',
  },
});
