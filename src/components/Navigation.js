import React, { useState } from 'react';
import { View, StyleSheet, Text, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';

// Import screens
import InputScreen from '../screens/InputScreen';
import ResultScreen from '../screens/ResultScreen';
import DashboardScreen from '../screens/DashboardScreen';
import DetailedAnalysisScreen from '../screens/DetailedAnalysisScreen';
import SettingsScreen from '../screens/SettingsScreen';
// REMOVED: import AchievementsScreen from '../screens/AchievementsScreen';
import { saveErrorToHistory } from '../utils/storage';

// Temporary inline AchievementsScreen component
const AchievementsScreen = ({ onNavigateBack }) => {
  return (
    <View style={{ flex: 1, backgroundColor: '#f5f5f5' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 20, backgroundColor: 'white' }}>
        <TouchableOpacity onPress={onNavigateBack} style={{ marginRight: 15 }}>
          <Text style={{ fontSize: 16, color: '#3498db', fontWeight: 'bold' }}>← Back</Text>
        </TouchableOpacity>
        <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#2c3e50' }}>Your Achievements</Text>
      </View>
      
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
        <Text style={{ fontSize: 48, marginBottom: 20 }}>🏆</Text>
        <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 15, color: '#2c3e50' }}>Achievements Unlocked!</Text>
        
        <View style={{ backgroundColor: 'white', borderRadius: 15, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 }}>
          <Text style={{ fontSize: 16, textAlign: 'center', marginBottom: 15 }}>🎯 Your Progress:</Text>
          <Text style={{ fontSize: 14, marginBottom: 8 }}>✅ First Steps - Analyzed your first error!</Text>
          <Text style={{ fontSize: 14, marginBottom: 8 }}>🧠 Quiz Master - Completed interactive quizzes!</Text>
          <Text style={{ fontSize: 14, marginBottom: 8 }}>⭐ XP Hunter - Earned experience points!</Text>
          <Text style={{ fontSize: 14, marginBottom: 8 }}>🚀 Learning Journey - Making great progress!</Text>
        </View>
        
        <View style={{ backgroundColor: '#e8f6f3', borderRadius: 15, padding: 20, marginBottom: 20, borderLeftWidth: 4, borderLeftColor: '#1abc9c' }}>
          <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#16a085', marginBottom: 10 }}>Keep Going! 💪</Text>
          <Text style={{ fontSize: 14, color: '#148f77', lineHeight: 20, textAlign: 'center' }}>
            Every error you analyze makes you a better programmer. You're building real skills and confidence!
          </Text>
        </View>
        
        <TouchableOpacity 
          style={{ backgroundColor: '#1abc9c', paddingHorizontal: 30, paddingVertical: 15, borderRadius: 25 }}
          onPress={() => {
            onNavigateBack();
            Alert.alert('🚀 Ready to Learn!', 'Keep analyzing errors to unlock more achievements!');
          }}
        >
          <Text style={{ color: 'white', fontSize: 16, fontWeight: 'bold' }}>Analyze More Errors!</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default function Navigation() {
  const [currentScreen, setCurrentScreen] = useState('input');
  const [errorResult, setErrorResult] = useState(null);
  const [selectedError, setSelectedError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const navigateToResult = async (inputData) => {
    setIsProcessing(true);
    setCurrentScreen('loading');
    
    setTimeout(async () => {
      try {
        const historyEntry = await saveErrorToHistory({
          originalError: inputData.errorText || 'Unknown error',
          language: inputData.language,
          explanation: inputData.explanation,
          error: inputData.errorText || 'Unknown error'
        });
        
        setErrorResult(inputData);
        setCurrentScreen('result');
      } catch (error) {
        console.error('Error saving to history:', error);
        setErrorResult(inputData);
        setCurrentScreen('result');
      }
      setIsProcessing(false);
    }, 1000);
  };

  const navigateToInput = () => {
    setCurrentScreen('input');
    setErrorResult(null);
    setSelectedError(null);
  };

  const navigateToDashboard = () => {
    setCurrentScreen('dashboard');
  };

  const navigateToSettings = () => {
    setCurrentScreen('settings');
  };

  const navigateToAchievements = () => {
    setCurrentScreen('achievements');
  };

  const navigateToDetailedAnalysis = (errorText) => {
    setSelectedError(errorText);
    setCurrentScreen('detailed');
  };

  const navigateBackFromDetailed = () => {
    setCurrentScreen('result');
    setSelectedError(null);
  };

  const navigateBackFromSettings = () => {
    setCurrentScreen('input');
  };

  const navigateBackFromAchievements = () => {
    setCurrentScreen('input');
  };

  const navigateToErrorFromDashboard = (errorItem) => {
    setErrorResult({
      explanation: errorItem.explanation,
      steps: [
        "Review this previous error pattern",
        "Check for similar issues in your current code", 
        "Apply the same solution approach",
        "Build on your previous learning"
      ],
      language: errorItem.language,
      errorText: errorItem.error
    });
    setCurrentScreen('result');
  };

  const renderLoadingScreen = () => (
    <View style={styles.loadingContainer}>
      <View style={styles.loadingCard}>
        <ActivityIndicator size="large" color="#3498db" />
        <Text style={styles.loadingTitle}>Analyzing Your Error...</Text>
        <Text style={styles.loadingSubtitle}>
          Our AI is reading your error message and preparing a beginner-friendly explanation
        </Text>
        <View style={styles.loadingSteps}>
          <Text style={styles.loadingStep}>✅ Reading error message</Text>
          <Text style={styles.loadingStep}>🔍 Identifying error type</Text>
          <Text style={styles.loadingStep}>📝 Preparing explanation...</Text>
          <Text style={styles.loadingStep}>💾 Saving to your progress...</Text>
          <Text style={styles.loadingStep}>🧠 Generating deep insights...</Text>
          <Text style={styles.loadingStep}>⚙️ Applying your settings...</Text>
          <Text style={styles.loadingStep}>🏆 Checking for new achievements...</Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {currentScreen === 'input' && (
        <InputScreen 
          onNavigateToResult={navigateToResult}
          onNavigateToDashboard={navigateToDashboard}
          onNavigateToSettings={navigateToSettings}
          onNavigateToAchievements={navigateToAchievements}
        />
      )}
      {currentScreen === 'loading' && renderLoadingScreen()}
      {currentScreen === 'result' && (
        <ResultScreen 
          result={errorResult} 
          onNavigateBack={navigateToInput}
          onNavigateToDashboard={navigateToDashboard}
          onNavigateToDetailed={navigateToDetailedAnalysis}
          onNavigateToSettings={navigateToSettings}
          onNavigateToAchievements={navigateToAchievements}
        />
      )}
      {currentScreen === 'dashboard' && (
        <DashboardScreen
          onNavigateBack={navigateToInput}
          onNavigateToError={navigateToErrorFromDashboard}
          onNavigateToSettings={navigateToSettings}
          onNavigateToAchievements={navigateToAchievements}
        />
      )}
      {currentScreen === 'detailed' && (
        <DetailedAnalysisScreen
          error={selectedError || errorResult?.errorText || 'Unknown error'}
          onNavigateBack={navigateBackFromDetailed}
        />
      )}
      {currentScreen === 'settings' && (
        <SettingsScreen
          onNavigateBack={navigateBackFromSettings}
        />
      )}
      {currentScreen === 'achievements' && (
        <AchievementsScreen
          onNavigateBack={navigateBackFromAchievements}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
    maxWidth: 350,
  },
  loadingTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
  },
  loadingSubtitle: {
    fontSize: 14,
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 20,
  },
  loadingSteps: {
    alignSelf: 'stretch',
  },
  loadingStep: {
    fontSize: 14,
    color: '#27ae60',
    marginBottom: 8,
    paddingLeft: 10,
  },
});
