import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView,
  Animated,
  Alert 
} from 'react-native';
import { getErrorHistory } from '../utils/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AchievementsScreen({ onNavigateBack }) {
  const [achievements, setAchievements] = useState([]);
  const [userStats, setUserStats] = useState({});
  const [fadeAnim] = useState(new Animated.Value(0));
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Dynamic theme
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
    lockedText: '#7f8c8d',
    progressBg: '#404040',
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
    lockedText: '#bdc3c7',
    progressBg: '#ecf0f1',
  };

  useEffect(() => {
    loadDarkModePreference();
    loadAchievements();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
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

  const loadAchievements = async () => {
    try {
      const history = await getErrorHistory();
      const progressStr = await AsyncStorage.getItem('user_progress');
      const progress = progressStr ? JSON.parse(progressStr) : {};
      
      const stats = {
        totalErrors: history.length,
        totalXP: progress.totalXP || 0,
        quizzesCompleted: progress.quizzesCompleted || 0,
        languages: Object.keys(progress).filter(key => !['totalErrors', 'totalXP', 'quizzesCompleted'].includes(key)).length,
        streakDays: calculateStreak(history),
        syntaxErrors: history.filter(e => e.error.toLowerCase().includes('syntax')).length,
        typeErrors: history.filter(e => e.error.toLowerCase().includes('type')).length,
        referenceErrors: history.filter(e => e.error.toLowerCase().includes('reference')).length,
      };
      
      setUserStats(stats);
      setAchievements(generateAchievements(stats));
    } catch (error) {
      console.error('Error loading achievements:', error);
    }
  };

  const calculateStreak = (history) => {
    if (history.length === 0) return 0;
    
    const today = new Date();
    let streak = 0;
    
    for (let i = 0; i < 7; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      
      const hasError = history.some(error => {
        const errorDate = new Date(error.timestamp);
        return errorDate.toDateString() === checkDate.toDateString();
      });
      
      if (hasError) {
        streak++;
      } else if (streak > 0) {
        break;
      }
    }
    
    return streak;
  };

  const generateAchievements = (stats) => {
    return [
      {
        id: 1,
        title: "First Steps",
        description: "Analyze your first error",
        icon: "👶",
        unlocked: stats.totalErrors >= 1,
        requirement: "1 error analyzed",
        progress: Math.min(stats.totalErrors, 1),
        maxProgress: 1,
        xp: 10,
        category: "Beginner"
      },
      {
        id: 2,
        title: "Getting Started",
        description: "Analyze 5 errors",
        icon: "🚀",
        unlocked: stats.totalErrors >= 5,
        requirement: "5 errors analyzed", 
        progress: Math.min(stats.totalErrors, 5),
        maxProgress: 5,
        xp: 25,
        category: "Beginner"
      },
      {
        id: 3,
        title: "Quiz Master",
        description: "Complete 3 quizzes correctly",
        icon: "🧠",
        unlocked: stats.quizzesCompleted >= 3,
        requirement: "3 quizzes completed",
        progress: Math.min(stats.quizzesCompleted, 3),
        maxProgress: 3,
        xp: 35,
        category: "Learner"
      },
      {
        id: 4,
        title: "XP Hunter",
        description: "Earn 100 total XP",
        icon: "⭐",
        unlocked: stats.totalXP >= 100,
        requirement: "100 XP earned",
        progress: Math.min(stats.totalXP, 100),
        maxProgress: 100,
        xp: 50,
        category: "Achiever"
      },
      {
        id: 5,
        title: "Syntax Slayer",
        description: "Fix 3 syntax errors",
        icon: "⚔️",
        unlocked: stats.syntaxErrors >= 3,
        requirement: "3 syntax errors fixed",
        progress: Math.min(stats.syntaxErrors, 3),
        maxProgress: 3,
        xp: 30,
        category: "Specialist"
      },
      {
        id: 6,
        title: "Type Master",
        description: "Fix 3 type errors",
        icon: "🎯",
        unlocked: stats.typeErrors >= 3,
        requirement: "3 type errors fixed",
        progress: Math.min(stats.typeErrors, 3),
        maxProgress: 3,
        xp: 30,
        category: "Specialist"
      },
      {
        id: 7,
        title: "Reference Guru",
        description: "Fix 3 reference errors",
        icon: "🔗",
        unlocked: stats.referenceErrors >= 3,
        requirement: "3 reference errors fixed",
        progress: Math.min(stats.referenceErrors, 3),
        maxProgress: 3,
        xp: 30,
        category: "Specialist"
      },
      {
        id: 8,
        title: "Polyglot",
        description: "Use 3 different programming languages",
        icon: "🌍",
        unlocked: stats.languages >= 3,
        requirement: "3 languages used",
        progress: Math.min(stats.languages, 3),
        maxProgress: 3,
        xp: 50,
        category: "Explorer"
      },
      {
        id: 9,
        title: "Consistent Learner",
        description: "Use app for 3 days in a row",
        icon: "📅",
        unlocked: stats.streakDays >= 3,
        requirement: "3-day streak",
        progress: Math.min(stats.streakDays, 3),
        maxProgress: 3,
        xp: 40,
        category: "Dedication"
      },
      {
        id: 10,
        title: "Problem Solver",
        description: "Analyze 10 errors",
        icon: "🧩",
        unlocked: stats.totalErrors >= 10,
        requirement: "10 errors analyzed",
        progress: Math.min(stats.totalErrors, 10),
        maxProgress: 10,
        xp: 75,
        category: "Intermediate"
      },
      {
        id: 11,
        title: "Debug Detective",
        description: "Analyze 25 errors",
        icon: "🕵️",
        unlocked: stats.totalErrors >= 25,
        requirement: "25 errors analyzed",
        progress: Math.min(stats.totalErrors, 25),
        maxProgress: 25,
        xp: 150,
        category: "Advanced"
      },
      {
        id: 12,
        title: "Error Whisperer",
        description: "Analyze 50 errors",
        icon: "👑",
        unlocked: stats.totalErrors >= 50,
        requirement: "50 errors analyzed",
        progress: Math.min(stats.totalErrors, 50),
        maxProgress: 50,
        xp: 300,
        category: "Expert"
      }
    ];
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Beginner': return '#27ae60';
      case 'Learner': return '#3498db';
      case 'Achiever': return '#f39c12';
      case 'Specialist': return '#e67e22';
      case 'Explorer': return '#9b59b6';
      case 'Dedication': return '#e74c3c';
      case 'Intermediate': return '#2ecc71';
      case 'Advanced': return '#8e44ad';
      case 'Expert': return '#c0392b';
      default: return '#95a5a6';
    }
  };

  const renderAchievement = (achievement) => (
    <View key={achievement.id} style={[
      styles.achievementCard,
      { backgroundColor: theme.cardBackground },
      achievement.unlocked && styles.achievementUnlocked
    ]}>
      <View style={styles.achievementHeader}>
        <Text style={styles.achievementIcon}>{achievement.icon}</Text>
        <View style={styles.achievementInfo}>
          <Text style={[
            styles.achievementTitle,
            { color: theme.primary },
            !achievement.unlocked && { color: theme.lockedText }
          ]}>
            {achievement.title}
          </Text>
          <Text style={[
            styles.achievementDescription,
            { color: theme.secondary },
            !achievement.unlocked && { color: theme.lockedText }
          ]}>
            {achievement.description}
          </Text>
          <Text style={[styles.requirementText, { color: theme.secondary }]}>
            {achievement.requirement}
          </Text>
        </View>
        <View style={[
          styles.categoryBadge,
          { backgroundColor: getCategoryColor(achievement.category) }
        ]}>
          <Text style={styles.categoryText}>{achievement.category}</Text>
        </View>
      </View>
      
      <View style={styles.achievementProgress}>
        <View style={styles.progressInfo}>
          <Text style={[styles.progressText, { color: theme.text }]}>
            {achievement.progress}/{achievement.maxProgress}
          </Text>
          <Text style={[styles.xpText, { color: theme.warning }]}>+{achievement.xp} XP</Text>
        </View>
        <View style={[styles.progressBar, { backgroundColor: theme.progressBg }]}>
          <View style={[
            styles.progressFill,
            { 
              width: `${Math.min((achievement.progress / achievement.maxProgress) * 100, 100)}%`,
              backgroundColor: achievement.unlocked ? theme.success : theme.secondary
            }
          ]} />
        </View>
      </View>
      
      {achievement.unlocked && (
        <View style={styles.unlockedBadge}>
          <Text style={[styles.unlockedText, { color: theme.success }]}>✅ UNLOCKED!</Text>
        </View>
      )}
    </View>
  );

  const totalXP = achievements.filter(a => a.unlocked).reduce((sum, a) => sum + a.xp, 0);
  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        
        {/* Header */}
        <View style={[styles.header, { backgroundColor: theme.cardBackground }]}>
          <TouchableOpacity style={styles.backButton} onPress={onNavigateBack}>
            <Text style={[styles.backButtonText, { color: theme.accent }]}>← Back</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: theme.primary }]}>Your Achievements</Text>
        </View>

        {/* Stats Summary */}
        <View style={[styles.summaryCard, { backgroundColor: theme.cardBackground }]}>
          <Text style={[styles.summaryTitle, { color: theme.primary }]}>🏆 Your Progress</Text>
          <View style={styles.summaryStats}>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: theme.warning }]}>{unlockedCount}</Text>
              <Text style={[styles.statLabel, { color: theme.secondary }]}>Unlocked</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: theme.warning }]}>{totalXP}</Text>
              <Text style={[styles.statLabel, { color: theme.secondary }]}>Achievement XP</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: theme.warning }]}>{achievements.length - unlockedCount}</Text>
              <Text style={[styles.statLabel, { color: theme.secondary }]}>Remaining</Text>
            </View>
          </View>
          
          <View style={styles.overallProgress}>
            <Text style={[styles.overallProgressText, { color: theme.text }]}>
              Overall Progress: {Math.round((unlockedCount / achievements.length) * 100)}%
            </Text>
            <View style={[styles.overallProgressBar, { backgroundColor: theme.progressBg }]}>
              <View style={[
                styles.overallProgressFill,
                { width: `${(unlockedCount / achievements.length) * 100}%`, backgroundColor: theme.warning }
              ]} />
            </View>
          </View>
        </View>

        {/* Achievement Categories */}
        {['Beginner', 'Learner', 'Achiever', 'Specialist', 'Explorer', 'Dedication', 'Intermediate', 'Advanced', 'Expert'].map(category => {
          const categoryAchievements = achievements.filter(a => a.category === category);
          if (categoryAchievements.length === 0) return null;
          
          return (
            <View key={category} style={styles.categorySection}>
              <Text style={[styles.categoryTitle, { color: getCategoryColor(category) }]}>
                {category} ({categoryAchievements.filter(a => a.unlocked).length}/{categoryAchievements.length})
              </Text>
              {categoryAchievements.map(renderAchievement)}
            </View>
          );
        })}

        {/* Motivational Footer */}
        <View style={[styles.motivationCard, { 
          backgroundColor: isDarkMode ? '#0f2419' : '#e8f6f3',
          borderLeftColor: theme.success
        }]}>
          <Text style={[styles.motivationTitle, { color: theme.success }]}>Keep Going! 💪</Text>
          <Text style={[styles.motivationText, { color: theme.success }]}>
            Every error you analyze makes you a better programmer. 
            You're building real skills and confidence with each mistake you learn from!
          </Text>
          <TouchableOpacity 
            style={[styles.motivationButton, { backgroundColor: theme.success }]}
            onPress={() => {
              onNavigateBack();
              Alert.alert('🚀 Ready to Learn!', 'Keep analyzing errors to unlock more achievements!');
            }}
          >
            <Text style={styles.motivationButtonText}>Analyze More Errors!</Text>
          </TouchableOpacity>
        </View>

      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  backButton: {
    marginRight: 15,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  summaryCard: {
    margin: 20,
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  overallProgress: {
    alignItems: 'center',
  },
  overallProgressText: {
    fontSize: 14,
    marginBottom: 8,
  },
  overallProgressBar: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  overallProgressFill: {
    height: '100%',
  },
  categorySection: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  achievementCard: {
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    opacity: 0.6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  achievementUnlocked: {
    opacity: 1,
    borderLeftWidth: 4,
    borderLeftColor: '#27ae60',
  },
  achievementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  achievementIcon: {
    fontSize: 24,
    marginRight: 15,
  },
  achievementInfo: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  achievementDescription: {
    fontSize: 14,
    marginBottom: 4,
  },
  requirementText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  categoryText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  achievementProgress: {
    marginBottom: 5,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
  },
  xpText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  unlockedBadge: {
    alignSelf: 'flex-end',
  },
  unlockedText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  motivationCard: {
    margin: 20,
    borderRadius: 15,
    padding: 20,
    borderLeftWidth: 4,
    alignItems: 'center',
  },
  motivationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  motivationText: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 15,
  },
  motivationButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
  },
  motivationButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
