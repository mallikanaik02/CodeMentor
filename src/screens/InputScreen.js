import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView,
  Alert 
} from 'react-native';
import { explainError } from '../services/geminiService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getErrorHistory } from '../utils/storage';

export default function InputScreen({ onNavigateToResult, onNavigateToDashboard, onNavigateToSettings, onNavigateToAchievements }) {
  const [errorText, setErrorText] = useState('');
  const [language, setLanguage] = useState('JavaScript');
  const [isLoading, setIsLoading] = useState(false);
  const [showLanguages, setShowLanguages] = useState(false);
  const [recentBadges, setRecentBadges] = useState([]);
  const [userLevel, setUserLevel] = useState('Beginner');
  const [isDarkMode, setIsDarkMode] = useState(false);

  const languages = ['JavaScript', 'Python', 'Java', 'C++', 'TypeScript', 'React', 'Node.js'];

  useEffect(() => {
    loadUserBadges();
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
      
      Alert.alert(
        isDarkMode ? '☀️ Light Mode' : '🌙 Dark Mode', 
        `Switched to ${newDarkMode ? 'dark' : 'light'} mode!`
      );
    } catch (error) {
      console.error('Error saving dark mode preference:', error);
    }
  };

  const loadUserBadges = async () => {
    try {
      const history = await getErrorHistory();
      const progressStr = await AsyncStorage.getItem('user_progress');
      const progress = progressStr ? JSON.parse(progressStr) : {};
      
      const stats = {
        totalErrors: history.length,
        totalXP: progress.totalXP || 0,
        quizzesCompleted: progress.quizzesCompleted || 0,
      };
      
      const level = calculateUserLevel(stats.totalXP);
      setUserLevel(level);
      
      const badges = getUnlockedBadges(stats);
      setRecentBadges(badges.slice(-3));
    } catch (error) {
      console.error('Error loading badges:', error);
    }
  };

  const calculateUserLevel = (totalXP) => {
    if (totalXP < 50) return 'Beginner';
    if (totalXP < 150) return 'Learner';
    if (totalXP < 300) return 'Scholar';
    if (totalXP < 500) return 'Expert';
    return 'Master';
  };

  const getUnlockedBadges = (stats) => {
    const allBadges = [
      { id: 1, title: "First Steps", icon: "👶", unlocked: stats.totalErrors >= 1, xp: 10 },
      { id: 2, title: "Getting Started", icon: "🚀", unlocked: stats.totalErrors >= 5, xp: 25 },
      { id: 3, title: "Quiz Master", icon: "🧠", unlocked: stats.quizzesCompleted >= 3, xp: 35 },
      { id: 4, title: "XP Hunter", icon: "⭐", unlocked: stats.totalXP >= 100, xp: 50 },
      { id: 5, title: "Problem Solver", icon: "🧩", unlocked: stats.totalErrors >= 10, xp: 75 },
      { id: 6, title: "Debug Detective", icon: "🕵️", unlocked: stats.totalErrors >= 25, xp: 150 },
    ];
    
    return allBadges.filter(badge => badge.unlocked);
  };

  const handleAnalyzeError = async () => {
    if (!errorText.trim()) {
      Alert.alert('Please enter an error message');
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await explainError(errorText, language);
      
      onNavigateToResult({
        ...result,
        errorText: errorText
      });
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const selectSampleError = (error) => {
    setErrorText(error);
  };

  const selectLanguage = (lang) => {
    setLanguage(lang);
    setShowLanguages(false);
  };

  // Get theme-based styles
  const theme = isDarkMode ? darkTheme : lightTheme;

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header with Navigation Buttons */}
      <View style={[styles.header, { backgroundColor: theme.cardBackground }]}>
        <View style={styles.leftButtons}>
          <TouchableOpacity 
            style={styles.dashboardButton}
            onPress={onNavigateToDashboard}
          >
            <Text style={styles.dashboardButtonText}>📊 Dashboard</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.rightButtons}>
          {/* Dark Mode Toggle Button */}
          <TouchableOpacity 
            style={[styles.darkModeButton, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}
            onPress={toggleDarkMode}
          >
            <Text style={styles.darkModeIcon}>{isDarkMode ? '🌙' : '☀️'}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.achievementsButton}
            onPress={onNavigateToAchievements}
          >
            <Text style={styles.achievementsButtonText}>🏆 Badges</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.settingsButton}
            onPress={onNavigateToSettings}
          >
            <Text style={styles.settingsButtonText}>⚙️ Settings</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={[styles.title, { color: theme.primary }]}>CodeMentor</Text>
      <Text style={[styles.subtitle, { color: theme.secondary }]}>Your AI coding buddy for error explanations</Text>
      
      {/* 1. PROGRAMMING LANGUAGES FIRST - W3Schools style horizontal row */}
      <Text style={[styles.sectionTitle, { color: theme.primary }]}>Choose Your Programming Language:</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.languageScrollContainer}>
        <View style={styles.languageRow}>
          {languages.map((lang) => (
            <TouchableOpacity
              key={lang}
              style={[
                styles.languageChip,
                { backgroundColor: theme.cardBackground, borderColor: theme.border },
                language === lang && { backgroundColor: '#3498db', borderColor: '#3498db' }
              ]}
              onPress={() => selectLanguage(lang)}
            >
              <Text style={[
                styles.languageChipText,
                { color: theme.text },
                language === lang && { color: 'white' }
              ]}>
                {lang}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
      
      {/* 2. ERROR INPUT SECTION SECOND */}
      <Text style={[styles.sectionTitle, { color: theme.primary }]}>Paste Your Error Message:</Text>
      <TextInput
        style={[styles.textInput, { backgroundColor: theme.cardBackground, borderColor: theme.border, color: theme.text }]}
        placeholder="Paste your error message here..."
        placeholderTextColor={theme.placeholder}
        multiline
        value={errorText}
        onChangeText={setErrorText}
      />
      
      <Text style={[styles.sampleLabel, { color: theme.secondary }]}>Try these examples:</Text>
      <View style={styles.sampleButtonsContainer}>
        <TouchableOpacity 
          style={[styles.sampleButton, { backgroundColor: theme.chipBackground }]}
          onPress={() => selectSampleError("SyntaxError: Unexpected token '}' in line 15")}
        >
          <Text style={[styles.sampleButtonText, { color: theme.chipText }]}>Syntax Error</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.sampleButton, { backgroundColor: theme.chipBackground }]}
          onPress={() => selectSampleError("TypeError: Cannot read property 'length' of undefined")}
        >
          <Text style={[styles.sampleButtonText, { color: theme.chipText }]}>Type Error</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.sampleButton, { backgroundColor: theme.chipBackground }]}
          onPress={() => selectSampleError("ReferenceError: myVariable is not defined")}
        >
          <Text style={[styles.sampleButtonText, { color: theme.chipText }]}>Reference Error</Text>
        </TouchableOpacity>
      </View>

      {/* Advanced Sample Errors */}
      <View style={styles.advancedSamplesContainer}>
        <TouchableOpacity 
          style={[styles.advancedSampleButton, { backgroundColor: isDarkMode ? '#3a2f0a' : '#fff3cd' }]}
          onPress={() => selectSampleError("Error: Module not found: Can't resolve './components/MyComponent'")}
        >
          <Text style={[styles.advancedSampleText, { color: isDarkMode ? '#f39c12' : '#856404' }]}>🔧 Module Error</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.advancedSampleButton, { backgroundColor: isDarkMode ? '#3a2f0a' : '#fff3cd' }]}
          onPress={() => selectSampleError("Warning: Each child in a list should have a unique 'key' prop")}
        >
          <Text style={[styles.advancedSampleText, { color: isDarkMode ? '#f39c12' : '#856404' }]}>⚠️ React Warning</Text>
        </TouchableOpacity>
      </View>
      
      <TouchableOpacity 
        style={[styles.button, isLoading && styles.buttonDisabled]}
        onPress={handleAnalyzeError}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>
          {isLoading ? 'Analyzing...' : '🤖 Explain My Error'}
        </Text>
      </TouchableOpacity>

      {/* 3. ACHIEVEMENT BADGES THIRD */}
      {recentBadges.length > 0 && (
        <View style={[styles.badgeShowcase, { backgroundColor: theme.cardBackground }]}>
          <View style={styles.levelBanner}>
            <Text style={styles.levelText}>Level: {userLevel}</Text>
            <Text style={styles.levelSubtext}>Keep learning to advance!</Text>
          </View>
          
          <Text style={[styles.badgeShowcaseTitle, { color: theme.primary }]}>🎖️ Recent Achievements</Text>
          <View style={styles.badgeContainer}>
            {recentBadges.map((badge, index) => (
              <TouchableOpacity 
                key={badge.id} 
                style={[
                  styles.badgeItem, 
                  { backgroundColor: theme.chipBackground },
                  index === recentBadges.length - 1 && styles.latestBadge
                ]}
                onPress={() => Alert.alert(`🏆 ${badge.title}`, `You earned this badge! +${badge.xp} XP`)}
              >
                <Text style={styles.badgeIcon}>{badge.icon}</Text>
                <Text style={[styles.badgeTitle, { color: theme.primary }]}>{badge.title}</Text>
                {index === recentBadges.length - 1 && (
                  <View style={styles.newBadge}>
                    <Text style={styles.newBadgeText}>NEW!</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.viewAllBadges} onPress={onNavigateToAchievements}>
            <Text style={styles.viewAllBadgesText}>View All Achievements →</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 4. COMING SOON AS FOOTER */}
      <View style={[styles.footer, { borderTopColor: theme.border }]}>
        <View style={[styles.featurePreview, { backgroundColor: isDarkMode ? '#0f2419' : '#e8f6f3' }]}>
          <Text style={[styles.featureTitle, { color: isDarkMode ? '#1abc9c' : '#16a085' }]}>🚀 Coming Soon</Text>
          <Text style={[styles.featureText, { color: isDarkMode ? '#16a085' : '#148f77' }]}>
            • Code suggestions & auto-fixes{'\n'}
            • Integration with VS Code{'\n'}
            • Live mentor chat{'\n'}
            • Personalized learning paths
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

// Theme configurations
const lightTheme = {
  background: '#f5f5f5',
  cardBackground: 'white',
  primary: '#2c3e50',
  secondary: '#7f8c8d',
  text: '#34495e',
  placeholder: '#95a5a6',
  border: '#e0e0e0',
  chipBackground: '#ecf0f1',
  chipText: '#34495e',
};

const darkTheme = {
  background: '#1a1a1a',
  cardBackground: '#2d2d2d',
  primary: '#ecf0f1',
  secondary: '#bdc3c7',
  text: '#ecf0f1',
  placeholder: '#7f8c8d',
  border: '#404040',
  chipBackground: '#404040',
  chipText: '#ecf0f1',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    padding: 15,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  leftButtons: {
    flexDirection: 'row',
  },
  rightButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  // Dark mode toggle button
  darkModeButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    marginRight: 8,
  },
  darkModeIcon: {
    fontSize: 16,
  },
  dashboardButton: {
    backgroundColor: '#9b59b6',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  dashboardButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  achievementsButton: {
    backgroundColor: '#f39c12',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  achievementsButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  settingsButton: {
    backgroundColor: '#34495e',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  settingsButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  // W3Schools-style horizontal language selector
  languageScrollContainer: {
    marginBottom: 25,
  },
  languageRow: {
    flexDirection: 'row',
    paddingHorizontal: 5,
  },
  languageChip: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    marginRight: 10,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  languageChipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  textInput: {
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    minHeight: 120,
    textAlignVertical: 'top',
    borderWidth: 1,
    marginBottom: 20,
  },
  sampleLabel: {
    fontSize: 14,
    marginBottom: 10,
    textAlign: 'center',
  },
  sampleButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  sampleButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 15,
    flex: 1,
    marginHorizontal: 3,
  },
  sampleButtonText: {
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '500',
  },
  advancedSamplesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  advancedSampleButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 15,
    flex: 1,
    marginHorizontal: 3,
    borderLeftWidth: 3,
    borderLeftColor: '#f39c12',
  },
  advancedSampleText: {
    fontSize: 11,
    textAlign: 'center',
    fontWeight: '600',
  },
  button: {
    backgroundColor: '#3498db',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  buttonDisabled: {
    backgroundColor: '#bdc3c7',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  // Achievement badges section
  badgeShowcase: {
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  levelBanner: {
    backgroundColor: '#3498db',
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
    alignItems: 'center',
  },
  levelText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  levelSubtext: {
    color: 'white',
    fontSize: 12,
    opacity: 0.9,
  },
  badgeShowcaseTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  badgeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
  },
  badgeItem: {
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    minWidth: 70,
    position: 'relative',
  },
  latestBadge: {
    backgroundColor: '#fff3cd',
    borderWidth: 2,
    borderColor: '#f39c12',
  },
  badgeIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  badgeTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  newBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#e74c3c',
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  newBadgeText: {
    color: 'white',
    fontSize: 8,
    fontWeight: 'bold',
  },
  viewAllBadges: {
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#ecf0f1',
  },
  viewAllBadgesText: {
    color: '#3498db',
    fontSize: 14,
    fontWeight: 'bold',
  },
  // Footer styles
  footer: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
  },
  featurePreview: {
    borderRadius: 15,
    padding: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#1abc9c',
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    lineHeight: 20,
  },
});
