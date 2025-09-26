import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView,
  FlatList 
} from 'react-native';
import { getErrorHistory, getLearningStats, getUserProgress } from '../utils/storage';

export default function DashboardScreen({ onNavigateBack, onNavigateToError }) {
  const [stats, setStats] = useState({});
  const [recentErrors, setRecentErrors] = useState([]);
  const [progress, setProgress] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [statsData, historyData, progressData] = await Promise.all([
        getLearningStats(),
        getErrorHistory(),
        getUserProgress()
      ]);
      
      setStats(statsData);
      setRecentErrors(historyData.slice(0, 5));
      setProgress(progressData);
      setLoading(false);
    } catch (error) {
      console.error('Error loading dashboard:', error);
      setLoading(false);
    }
  };

  const renderErrorItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.errorItem}
      onPress={() => onNavigateToError(item)}
    >
      <View style={styles.errorHeader}>
        <Text style={styles.errorLanguage}>{item.language}</Text>
        <Text style={styles.errorDate}>
          {new Date(item.timestamp).toLocaleDateString()}
        </Text>
      </View>
      <Text style={styles.errorText} numberOfLines={2}>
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
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading your progress...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Your Learning Dashboard</Text>
        <Text style={styles.subtitle}>Track your coding journey</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.totalErrors || 0}</Text>
          <Text style={styles.statLabel}>Errors Solved</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.languagesLearned || 0}</Text>
          <Text style={styles.statLabel}>Languages</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.streakDays || 0}</Text>
          <Text style={styles.statLabel}>Day Streak</Text>
        </View>
      </View>

      {/* Progress Level */}
      <View style={styles.levelCard}>
        <Text style={styles.levelTitle}>Your Level: {stats.progressLevel || 'Beginner'}</Text>
        <Text style={styles.levelDescription}>
          Most common error type: {stats.commonErrorType || 'None yet'}
        </Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${Math.min((stats.totalErrors || 0) * 10, 100)}%` }]} />
        </View>
      </View>

      {/* Recent Errors */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Errors</Text>
        {recentErrors.length > 0 ? (
          <FlatList
            data={recentErrors}
            renderItem={renderErrorItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        ) : (
          <Text style={styles.emptyText}>No errors analyzed yet. Start learning!</Text>
        )}
      </View>

      {/* Language Progress */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Language Progress</Text>
        {Object.keys(progress).filter(key => key !== 'totalErrors').map(language => (
          <View key={language} style={styles.languageProgress}>
            <Text style={styles.languageName}>{language}</Text>
            <Text style={styles.languageCount}>{progress[language].count} errors</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity style={styles.backButton} onPress={onNavigateBack}>
        <Text style={styles.backButtonText}>Back to Error Analysis</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#7f8c8d',
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginTop: 20,
  },
  subtitle: {
    fontSize: 16,
    color: '#7f8c8d',
    marginTop: 5,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  statCard: {
    backgroundColor: 'white',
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
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#3498db',
  },
  statLabel: {
    fontSize: 12,
    color: '#7f8c8d',
    marginTop: 5,
  },
  levelCard: {
    backgroundColor: 'white',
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
    color: '#27ae60',
    marginBottom: 5,
  },
  levelDescription: {
    fontSize: 14,
    color: '#7f8c8d',
    marginBottom: 15,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#ecf0f1',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3498db',
  },
  section: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
  },
  errorItem: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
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
    color: '#3498db',
  },
  errorDate: {
    fontSize: 12,
    color: '#7f8c8d',
  },
  errorText: {
    fontSize: 14,
    color: '#34495e',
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
    color: '#7f8c8d',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  languageProgress: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 8,
  },
  languageName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2c3e50',
  },
  languageCount: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  backButton: {
    backgroundColor: '#3498db',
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
