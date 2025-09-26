import React, { useState } from 'react';
import { View, StyleSheet, Text, ActivityIndicator } from 'react-native';

// Import screens
import InputScreen from '../screens/InputScreen';
import ResultScreen from '../screens/ResultScreen';
import DashboardScreen from '../screens/DashboardScreen';
import { saveErrorToHistory } from '../utils/storage';

export default function Navigation() {
  const [currentScreen, setCurrentScreen] = useState('input');
  const [errorResult, setErrorResult] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const navigateToResult = async (inputData) => {
    setIsProcessing(true);
    setCurrentScreen('loading');
    
    // Save to history and simulate processing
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
  };

  const navigateToDashboard = () => {
    setCurrentScreen('dashboard');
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
      language: errorItem.language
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
        />
      )}
      {currentScreen === 'loading' && renderLoadingScreen()}
      {currentScreen === 'result' && (
        <ResultScreen 
          result={errorResult} 
          onNavigateBack={navigateToInput}
          onNavigateToDashboard={navigateToDashboard}
        />
      )}
      {currentScreen === 'dashboard' && (
        <DashboardScreen
          onNavigateBack={navigateToInput}
          onNavigateToError={navigateToErrorFromDashboard}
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
