import React, { useState } from 'react';
import { View } from 'react-native';

// Import screens (we'll create these next)
import InputScreen from '../screens/InputScreen';
import ResultScreen from '../screens/ResultScreen';

export default function Navigation() {
  const [currentScreen, setCurrentScreen] = useState('input');
  const [errorResult, setErrorResult] = useState(null);

  const navigateToResult = (result) => {
    setErrorResult(result);
    setCurrentScreen('result');
  };

  const navigateToInput = () => {
    setCurrentScreen('input');
    setErrorResult(null);
  };

  return (
    <View style={{ flex: 1 }}>
      {currentScreen === 'input' && (
        <InputScreen onNavigateToResult={navigateToResult} />
      )}
      {currentScreen === 'result' && (
        <ResultScreen 
          result={errorResult} 
          onNavigateBack={navigateToInput} 
        />
      )}
    </View>
  );
}
