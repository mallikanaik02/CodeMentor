import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView,
  FlatList,
  RefreshControl
} from 'react-native';
import { getErrorHistory, getLearningStats, getUserProgress } from '../utils/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function DashboardScreen({ onNavigateBack, onNavigateToError, onNavigateToSettings, onNavigateToAchievements }) {
  const [stats, setStats] = useState({});
  const [recentErrors, setRecentErrors] = useState([]);
  const [progress, setProgress] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Simple theme without external hook
  const theme = isDarkMode ? {
    background: '#1a1a1a',
    cardBackground: '#2d2d2d',
    primary: '#ecf0f1',
    secondary: '#bdc3c7',
    text: '#ecf0f1',
    border: '#404040',
    accent: '#3498db',
    success: '#2ecc71',
    warning: '#f39c12',
  } : {
    background: '#f5f5f5',
    cardBackground: 'white',
    primary: '#2c3e50',
    secondary: '#7f8c8d',
    text: '#34495e',
    border: '#e0e0e0',
    accent: '#3498db',
    success: '#27ae60',
    warning: '#f39c12',
  };

  useEffect(() => {
    loadDashboardData();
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

  const loadDashboardData = async () => {
    try {
      const [statsData, historyData, progressData] = await Promise.all([
        getLearningStats(),
        getErrorHistory(),
        getUserProgress()
      ]);
      
      // Get XP and quiz data from AsyncStorage
      const userProgressStr = await AsyncStorage.getItem('user_progress');
      const userProgressData = userProgressStr ? JSON.parse(userProgressStr) : {};
      
      // Combine all stats including XP
      const combinedStats = {
        ...statsData,
        totalXP: userProgressData.totalXP || 0,
        quizzesCompleted: userProgressData.quizzesCompleted || 0,
        totalErrors: historyData.length,
        languagesLearned: Object.keys(progressData).filter(key => key !== 'totalErrors').length,
        streakDays: calculateStreak(historyData),
        commonErrorType: getMostCommonErrorType(historyData),
        progressLevel: calculateLevel(historyData.length),
        averageXPPerQuiz: userProgressData.quizzesCompleted ? 
          Math.round((userProgressData.totalXP || 0) / userProgressData.quizzesCompleted) : 0
      };
      
      setStats(combinedStats);
      setRecentErrors(historyData.slice(0, 5));
      setProgress(progressData);
      setLoading(false);
      setRefreshing(false);
    } catch (error) {
      console.error('Error loading dashboard:', error);
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  const calculateStreak = (history) => {
    if (history.length === 0) return 0;
    
    const today = new Date();
    let streak = 0;
    let currentDate = new Date(today);
    
    for (let i = 0; i < 7; i++) {
      const dayStr = currentDate.toDateString();
      const hasErrorToday = history.some(error => 
        new Date(error.timestamp).toDateString() === dayStr
      );
      
      if (hasErrorToday) {
        streak++;
      } else if (streak > 0) {
        break;
      }
      
      currentDate.setDate(currentDate.getDate() - 1);
    }
    
    return streak;
  };

  const getMostCommonErrorType = (history) => {
    const types = {};
    history.forEach(error => {
      const type = error.error.toLowerCase().includes('syntax') ? 'Syntax' :
                   error.error.toLowerCase().includes('type') ? 'Type' :
                   error.error.toLowerCase().includes('reference') ? 'Reference' : 'Other';
      types[type] = (types[type] || 0) + 1;
    });
    
    return Object.keys(types).reduce((a, b) => types[a] > types[b] ? a : b, 'None');
  };

  const calculateLevel = (errorCount) => {
    if (errorCount < 5) return 'Beginner';
    if (errorCount < 15) return 'Learning';
    if (errorCount < 30) return 'Intermediate';
    return 'Advanced';
  };

  const getXPLevel = (totalXP) => {
    if (totalXP < 50) return { level: 'Novice', progress: totalXP / 50 };
    if (totalXP < 150) return { level: 'Learner', progress: (totalXP - 50) / 100 };
    if (totalXP < 300) return { level: 'Scholar', progress: (totalXP - 150) / 150 };
    if (totalXP < 500) return { level: 'Expert', progress: (totalXP - 300) / 200 };
    return { level: 'Master', progress: 1 };
  };

  const renderErrorItem = ({ item }) => (
    <TouchableOpacity 
      style={[styles.errorItem, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}
      onPress={() => onNavigateToError(item)}
    >
      <View style={styles.errorHeader}>
        <Text style={[styles.errorLanguage, { color: theme.accent }]}>{item.language}</Text>
        <Text style={[styles.errorDate, { color: theme.secondary }]}>
          {new Date(item.timestamp).toLocaleDateString()}
        </Text>
      </View>
      <Text style={[styles.errorText, { color: theme.text }]} numberOfLines={2}>
        {item.error}
      </Text>
      <View style={styles.errorFooter}>
        <Text style={[styles.difficultyTag, styles[`difficulty${item.difficulty}`]]}>
          {item.difficulty}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <Text style={[styles.loadingText, { color: theme.text }]}>Loading your progress...</Text>
      </View>
    );
  }

  const xpLevelInfo = getXPLevel(stats.totalXP || 0);

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.background }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={['#3498db']}
        />
      }
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.primary }]}>Your Learning Dashboard</Text>
        <Text style={[styles.subtitle, { color: theme.secondary }]}>Track your coding journey</Text>
      </View>

      {/* Main Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={[styles.statCard, { backgroundColor: theme.cardBackground }]}>
          <Text style={[styles.statNumber, { color: theme.accent }]}>{stats.totalErrors || 0}</Text>
          <Text style={[styles.statLabel, { color: theme.secondary }]}>Errors Solved</Text>
        </View>
        <View style={[styles.statCard, styles.xpCard, { backgroundColor: isDarkMode ? '#2d1b0e' : '#fff9e6' }]}>
          <Text style={[styles.statNumber, { color: theme.warning }]}>{stats.totalXP || 0}</Text>
          <Text style={[styles.statLabel, { color: theme.secondary }]}>Total XP</Text>
          <Text style={[styles.xpLevel, { color: theme.warning }]}>{xpLevelInfo.level}</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.cardBackground }]}>
          <Text style={[styles.statNumber, { color: theme.accent }]}>{stats.streakDays || 0}</Text>
          <Text style={[styles.statLabel, { color: theme.secondary }]}>Day Streak</Text>
        </View>
      </View>

      {/* XP Progress Level */}
      <View style={[styles.xpProgressCard, { backgroundColor: theme.cardBackground }]}>
        <Text style={[styles.xpProgressTitle, { color: theme.warning }]}>🎯 XP Progress: {xpLevelInfo.level}</Text>
        <View style={[styles.xpProgressBar, { backgroundColor: isDarkMode ? '#404040' : '#ecf0f1' }]}>
          <View style={[styles.xpProgressFill, { width: `${xpLevelInfo.progress * 100}%`, backgroundColor: theme.warning }]} />
        </View>
        <Text style={[styles.xpProgressText, { color: theme.secondary }]}>
          {Math.round(xpLevelInfo.progress * 100)}% to next level
        </Text>
      </View>

      {/* Progress Level Card */}
      <View style={[styles.levelCard, { backgroundColor: theme.cardBackground }]}>
        <Text style={[styles.levelTitle, { color: theme.success }]}>Your Level: {stats.progressLevel || 'Beginner'}</Text>
        <Text style={[styles.levelDescription, { color: theme.secondary }]}>
          Most common error type: {stats.commonErrorType || 'None yet'}
        </Text>
        <View style={[styles.progressBar, { backgroundColor: isDarkMode ? '#404040' : '#ecf0f1' }]}>
          <View style={[styles.progressFill, { width: `${Math.min((stats.totalErrors || 0) * 10, 100)}%`, backgroundColor: theme.accent }]} />
        </View>
      </View>

      {/* Recent Errors */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.primary }]}>Recent Errors</Text>
        {recentErrors.length > 0 ? (
          <FlatList
            data={recentErrors}
            renderItem={renderErrorItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        ) : (
          <Text style={[styles.emptyText, { color: theme.secondary }]}>No errors analyzed yet. Start learning!</Text>
        )}
      </View>

      {/* CLEANED UP Language Progress - NO XP OR QUIZ STATS */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.primary }]}>Language Experience</Text>
        <Text style={[styles.sectionSubtitle, { color: theme.secondary }]}>Programming languages you've worked with</Text>
        
        {Object.keys(progress).filter(key => key !== 'totalErrors').length > 0 ? (
          Object.keys(progress).filter(key => key !== 'totalErrors').map(language => (
            <View key={language} style={[styles.languageProgress, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
              <View style={styles.languageHeader}>
                <Text style={[styles.languageName, { color: theme.primary }]}>{language}</Text>
                <View style={[styles.languageBadge, { backgroundColor: theme.accent }]}>
                  <Text style={styles.languageBadgeText}>{progress[language].count}</Text>
                </View>
              </View>
              <Text style={[styles.languageDescription, { color: theme.secondary }]}>
                {progress[language].count} {progress[language].count === 1 ? 'error' : 'errors'} analyzed
              </Text>
              <Text style={[styles.languageLastSeen, { color: theme.secondary }]}>
                Last practiced: {new Date(progress[language].lastSeen).toLocaleDateString()}
              </Text>
            </View>
          ))
        ) : (
          <View style={[styles.emptyLanguageCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
            <Text style={[styles.emptyLanguageText, { color: theme.secondary }]}>
              🚀 Start analyzing errors in different programming languages to see your experience here!
            </Text>
          </View>
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtonsContainer}>
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: theme.warning }]}
          onPress={onNavigateToAchievements}
        >
          <Text style={styles.actionButtonText}>🏆 View Achievements</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: theme.accent }]}
          onPress={onNavigateToSettings}
        >
          <Text style={styles.actionButtonText}>⚙️ Settings</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={[styles.backButton, { backgroundColor: theme.accent }]}
        onPress={onNavigateBack}
      >
        <Text style={styles.backButtonText}>Back to Error Analysis</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 20,
  },
  subtitle: {
    fontSize: 16,
    marginTop: 5,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  statCard: {
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  xpCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#f39c12',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 5,
  },
  xpLevel: {
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 2,
  },
  xpProgressCard: {
    borderRadius: 15,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  xpProgressTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  xpProgressBar: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 8,
  },
  xpProgressFill: {
    height: '100%',
  },
  xpProgressText: {
    fontSize: 12,
    textAlign: 'center',
  },
  section: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  sectionSubtitle: {
    fontSize: 14,
    marginBottom: 15,
    fontStyle: 'italic',
  },
  levelCard: {
    borderRadius: 15,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  levelTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  levelDescription: {
    fontSize: 14,
    marginBottom: 15,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  errorItem: {
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  errorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  errorLanguage: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  errorDate: {
    fontSize: 12,
  },
  errorText: {
    fontSize: 14,
    marginBottom: 10,
  },
  errorFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  difficultyTag: {
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: 'hidden',
  },
  difficultyEasy: {
    backgroundColor: '#d5f4e6',
    color: '#27ae60',
  },
  difficultyMedium: {
    backgroundColor: '#fef9e7',
    color: '#f39c12',
  },
  difficultyHard: {
    backgroundColor: '#fadbd8',
    color: '#e74c3c',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  // CLEANED UP Language Progress Styles
  languageProgress: {
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  languageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  languageName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  languageBadge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 24,
    alignItems: 'center',
  },
  languageBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  languageDescription: {
    fontSize: 14,
    marginBottom: 4,
  },
  languageLastSeen: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  emptyLanguageCard: {
    borderRadius: 10,
    padding: 20,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  emptyLanguageText: {
    fontSize: 14,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  actionButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 5,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  backButton: {
    margin: 20,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  backButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
