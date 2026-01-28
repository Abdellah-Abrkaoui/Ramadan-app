import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';

const customColors = {
  primary: '#1B7D2D',
  primaryContainer: '#D1F0D6',
  onPrimary: '#FFFFFF',
  secondary: '#2E5C35',
  onSecondary: '#FFFFFF',
  background: '#FFFFFF',
  surface: '#FFFFFF',
  error: '#BA1A1A',
};

export const LightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    ...customColors,
  },
};

export const DarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#1B7D2D',
    // Add dark mode specific overrides here if needed
  },
};
