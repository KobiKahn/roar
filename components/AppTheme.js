import React from 'react';

import { getNightModePreference, saveNightModePreference } from '../utils/storage.js';
import { colors, dayColors, themeAliases } from '../theme/colors.js';

function withAliases(palette) {
  return {
    ...palette,
    ...Object.entries(themeAliases).reduce((aliases, [alias, colorKey]) => ({
      ...aliases,
      [alias]: palette[colorKey],
    }), {}),
  };
}

const nightColors = withAliases(colors);
const lightColors = withAliases(dayColors);

const ThemeContext = React.createContext({
  isNightMode: true,
  colors: nightColors,
  setIsNightMode: () => {},
});

export function useAppTheme() {
  return React.useContext(ThemeContext);
}

export function AppThemeProvider({ children }) {
  const [isNightMode, setNightModeState] = React.useState(true);

  React.useEffect(() => {
    let isMounted = true;

    getNightModePreference()
      .then((preference) => {
        if (isMounted) {
          setNightModeState(preference);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  const setIsNightMode = React.useCallback((nextValue) => {
    setNightModeState(nextValue);
    saveNightModePreference(nextValue).catch(() => {});
  }, []);

  const value = React.useMemo(
    () => ({
      isNightMode,
      colors: isNightMode ? nightColors : lightColors,
      setIsNightMode,
    }),
    [isNightMode, setIsNightMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
