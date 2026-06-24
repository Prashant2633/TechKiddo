import React, { createContext, useContext, useEffect } from 'react';
import Animated, { useSharedValue, withTiming, SharedValue } from 'react-native-reanimated';
import { SDUITheme } from '../types/sdui';

export interface ThemeContextValue {
  theme: SDUITheme;
  // Shared values for smooth transition interpolations
  primaryShared: SharedValue<string>;
  secondaryShared: SharedValue<string>;
  accentShared: SharedValue<string>;
  backgroundShared: SharedValue<string>;
  borderRadiusShared: SharedValue<number>;
}

const defaultTheme: SDUITheme = {
  primary: '#5B5FEF',
  secondary: '#8B5CF6',
  accent: '#F59E0B',
  background: '#F8FAFC',
  borderRadius: 12,
  darkMode: false,
};

// Create default shared values (mocked for initial state)
const ThemeContext = createContext<ThemeContextValue>({
  theme: defaultTheme,
  primaryShared: { value: defaultTheme.primary } as any,
  secondaryShared: { value: defaultTheme.secondary } as any,
  accentShared: { value: defaultTheme.accent } as any,
  backgroundShared: { value: defaultTheme.background } as any,
  borderRadiusShared: { value: defaultTheme.borderRadius } as any,
});

interface ThemeProviderProps {
  theme: SDUITheme;
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ theme, children }) => {
  const primaryShared = useSharedValue(theme.primary);
  const secondaryShared = useSharedValue(theme.secondary);
  const accentShared = useSharedValue(theme.accent);
  const backgroundShared = useSharedValue(theme.background);
  const borderRadiusShared = useSharedValue(theme.borderRadius);

  // Transition values smoothly when theme prop shifts (OTA campaign updates)
  useEffect(() => {
    primaryShared.value = withTiming(theme.primary, { duration: 400 });
    secondaryShared.value = withTiming(theme.secondary, { duration: 400 });
    accentShared.value = withTiming(theme.accent, { duration: 400 });
    backgroundShared.value = withTiming(theme.background, { duration: 400 });
    borderRadiusShared.value = withTiming(theme.borderRadius, { duration: 400 });
  }, [theme, primaryShared, secondaryShared, accentShared, backgroundShared, borderRadiusShared]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        primaryShared,
        secondaryShared,
        accentShared,
        backgroundShared,
        borderRadiusShared,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
