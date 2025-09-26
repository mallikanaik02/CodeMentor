import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  ERROR_HISTORY: 'error_history',
  USER_PROGRESS: 'user_progress',
  LEARNING_STREAK: 'learning_streak'
};

export const saveErrorToHistory = async (errorData) => {
  try {
    const existingHistory = await getErrorHistory();
    const newEntry = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      error: errorData.originalError,
      language: errorData.language,
      explanation: errorData.explanation,
      solved: false,
      difficulty: calculateDifficulty(errorData.originalError) // Fixed: was errorData.error
    };
    
    const updatedHistory = [newEntry, ...existingHistory.slice(0, 49)]; // Keep last 50
    await AsyncStorage.setItem(STORAGE_KEYS.ERROR_HISTORY, JSON.stringify(updatedHistory));
    
    // Update progress
    await updateUserProgress(errorData.language);
    
    return newEntry;
  } catch (error) {
    console.error('Error saving to history:', error);
  }
};

export const getErrorHistory = async () => {
  try {
    const history = await AsyncStorage.getItem(STORAGE_KEYS.ERROR_HISTORY);
    return history ? JSON.parse(history) : [];
  } catch (error) {
    console.error('Error getting history:', error);
    return [];
  }
};

export const updateUserProgress = async (language) => {
  try {
    const progress = await getUserProgress();
    
    if (!progress[language]) {
      progress[language] = { count: 0, lastSeen: new Date().toISOString() };
    }
    
    progress[language].count += 1;
    progress[language].lastSeen = new Date().toISOString();
    progress.totalErrors = (progress.totalErrors || 0) + 1;
    
    await AsyncStorage.setItem(STORAGE_KEYS.USER_PROGRESS, JSON.stringify(progress));
    return progress;
  } catch (error) {
    console.error('Error updating progress:', error);
  }
};

export const getUserProgress = async () => {
  try {
    const progress = await AsyncStorage.getItem(STORAGE_KEYS.USER_PROGRESS);
    return progress ? JSON.parse(progress) : {};
  } catch (error) {
    console.error('Error getting progress:', error);
    return {};
  }
};

const calculateDifficulty = (errorText) => {
  const errorLower = errorText.toLowerCase();
  if (errorLower.includes('syntax') || errorLower.includes('missing')) return 'Easy';
  if (errorLower.includes('type') || errorLower.includes('undefined')) return 'Medium';
  if (errorLower.includes('reference') || errorLower.includes('scope')) return 'Hard';
  return 'Medium';
};

export const getLearningStats = async () => {
  try {
    const history = await getErrorHistory();
    const progress = await getUserProgress();
    
    const stats = {
      totalErrors: history.length,
      languagesLearned: Object.keys(progress).filter(key => key !== 'totalErrors').length,
      streakDays: await calculateStreak(history),
      commonErrorType: getMostCommonErrorType(history),
      progressLevel: calculateLevel(history.length)
    };
    
    return stats;
  } catch (error) {
    console.error('Error calculating stats:', error);
    return {};
  }
};

const calculateStreak = async (history) => {
  if (history.length === 0) return 0;
  
  const today = new Date();
  let streak = 0;
  let currentDate = new Date(today);
  
  for (let i = 0; i < 7; i++) { // Check last 7 days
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
