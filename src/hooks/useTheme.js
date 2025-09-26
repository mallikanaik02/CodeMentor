import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Theme configurations
export const lightTheme = {
  background: '#f5f5f5',
  cardBackground: 'white',
  primary: '#2c3e50',
  secondary: '#7f8c8d',
  text: '#34495e',
  placeholder: '#95a5a6',
  border: '#e0e0e0',
  chipBackground: '#ecf0f1',
  chipText: '#34495e',
  success: '#27ae60',
  warning: '#f39c12',
  error: '#e74c3c',
  info: '#3498db',
};

export const darkTheme = {
  background: '#1a1a1a',
  cardBackground: '#2d2d2d',
  primary: '#ecf0f1',
  secondary: '#bdc3c7',
  text: '#ecf0f1',
  placeholder: '#7f8c8d',
  border: '#404040',
  chipBackground: '#404040',
  chipText: '#ecf0f1',
  success: '#2ecc71',
  warning: '#f39c12',
  error: '#e74c3c',
  info: '#3498db',
};

export const useTheme = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    loadDarkModePreference();
  }, []);

  const loadDarkModePreference = async () => {
    try {
      const settings = await AsyncStorage.getItem('user_settings');
      if (settings) {
        const parsed = JSON.parse(settings);
        setIsDarkMode(parsed.darkMode || false);
      }
    } catch (error) {
      console.error('Error loading dark mode preference:', error);
    }
  };

  const toggleDarkMode = async () => {
    const newDarkMode = !isDarkMode;
    setIsDarkMode(newDarkMode);
    
    try {
      const settings = await AsyncStorage.getItem('user_settings');
      const currentSettings = settings ? JSON.parse(settings) : {};
      currentSettings.darkMode = newDarkMode;
      await AsyncStorage.setItem('user_settings', JSON.stringify(currentSettings));
    } catch (error) {
      console.error('Error saving dark mode preference:', error);
    }
  };

  const theme = isDarkMode ? darkTheme : lightTheme;

  return {
    isDarkMode,
    toggleDarkMode,
    theme,
  };
};
