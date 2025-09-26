import React, { useState } from 'react';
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

export default function InputScreen({ onNavigateToResult, onNavigateToDashboard }) {
  const [errorText, setErrorText] = useState('');
  const [language, setLanguage] = useState('JavaScript');
  const [isLoading, setIsLoading] = useState(false);
  const [showLanguages, setShowLanguages] = useState(false);

  const languages = ['JavaScript', 'Python', 'Java', 'C++', 'TypeScript', 'React', 'Node.js'];

  const handleAnalyzeError = async () => {
    if (!errorText.trim()) {
      Alert.alert('Please enter an error message');
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await explainError(errorText, language);
      
      // Pass both result and original error text for history
      onNavigateToResult({
        ...result,
        errorText: errorText // Add original error text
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

  return (
    <ScrollView style={styles.container}>
      {/* Header with Dashboard Button */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.dashboardButton}
          onPress={onNavigateToDashboard}
        >
          <Text style={styles.dashboardButtonText}>📊 Dashboard</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>CodeMentor</Text>
      <Text style={styles.subtitle}>Your AI coding buddy for error explanations</Text>
      
      <TextInput
        style={styles.textInput}
        placeholder="Paste your error message here..."
        multiline
        value={errorText}
        onChangeText={setErrorText}
      />
      
      <Text style={styles.sampleLabel}>Try these examples:</Text>
      <View style={styles.sampleButtonsContainer}>
        <TouchableOpacity 
          style={styles.sampleButton}
          onPress={() => selectSampleError("SyntaxError: Unexpected token '}' in line 15")}
        >
          <Text style={styles.sampleButtonText}>Syntax Error</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.sampleButton}
          onPress={() => selectSampleError("TypeError: Cannot read property 'length' of undefined")}
        >
          <Text style={styles.sampleButtonText}>Type Error</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.sampleButton}
          onPress={() => selectSampleError("ReferenceError: myVariable is not defined")}
        >
          <Text style={styles.sampleButtonText}>Reference Error</Text>
        </TouchableOpacity>
      </View>

      {/* Advanced Sample Errors */}
      <View style={styles.advancedSamplesContainer}>
        <TouchableOpacity 
          style={styles.advancedSampleButton}
          onPress={() => selectSampleError("Error: Module not found: Can't resolve './components/MyComponent'")}
        >
          <Text style={styles.advancedSampleText}>🔧 Module Error</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.advancedSampleButton}
          onPress={() => selectSampleError("Warning: Each child in a list should have a unique 'key' prop")}
        >
          <Text style={styles.advancedSampleText}>⚠️ React Warning</Text>
        </TouchableOpacity>
      </View>
      
      <Text style={styles.label}>Programming Language:</Text>
      <TouchableOpacity 
        style={styles.languageSelector}
        onPress={() => setShowLanguages(!showLanguages)}
      >
        <Text style={styles.selectedLanguage}>{language}</Text>
        <Text style={styles.dropdownArrow}>{showLanguages ? '▲' : '▼'}</Text>
      </TouchableOpacity>
      
      {showLanguages && (
        <View style={styles.languageDropdown}>
          {languages.map((lang) => (
            <TouchableOpacity
              key={lang}
              style={styles.languageOption}
              onPress={() => selectLanguage(lang)}
            >
              <Text style={[
                styles.languageOptionText,
                language === lang && styles.selectedLanguageText
              ]}>
                {lang}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      
      <TouchableOpacity 
        style={[styles.button, isLoading && styles.buttonDisabled]}
        onPress={handleAnalyzeError}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>
          {isLoading ? 'Analyzing...' : '🤖 Explain My Error'}
        </Text>
      </TouchableOpacity>

      {/* Feature Preview */}
      <View style={styles.featurePreview}>
        <Text style={styles.featureTitle}>🚀 Coming Soon</Text>
        <Text style={styles.featureText}>
          • Code suggestions & auto-fixes{'\n'}
          • Integration with VS Code{'\n'}
          • Live mentor chat{'\n'}
          • Personalized learning paths
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 10,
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#2c3e50',
    marginTop: 20,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    color: '#7f8c8d',
    marginBottom: 30,
  },
  textInput: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    minHeight: 120,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 20,
  },
  sampleLabel: {
    fontSize: 14,
    color: '#7f8c8d',
    marginBottom: 10,
    textAlign: 'center',
  },
  sampleButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  sampleButton: {
    backgroundColor: '#ecf0f1',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 15,
    flex: 1,
    marginHorizontal: 3,
  },
  sampleButtonText: {
    fontSize: 12,
    color: '#34495e',
    textAlign: 'center',
    fontWeight: '500',
  },
  advancedSamplesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  advancedSampleButton: {
    backgroundColor: '#fff3cd',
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
    color: '#856404',
    textAlign: 'center',
    fontWeight: '600',
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 5,
  },
  languageSelector: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 20,
  },
  selectedLanguage: {
    fontSize: 16,
    color: '#3498db',
    fontWeight: '500',
  },
  dropdownArrow: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  languageDropdown: {
    backgroundColor: 'white',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 20,
    marginTop: -15,
    maxHeight: 200,
  },
  languageOption: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  languageOptionText: {
    fontSize: 16,
    color: '#34495e',
  },
  selectedLanguageText: {
    color: '#3498db',
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#3498db',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonDisabled: {
    backgroundColor: '#bdc3c7',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  featurePreview: {
    backgroundColor: '#e8f6f3',
    borderRadius: 15,
    padding: 20,
    marginTop: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#1abc9c',
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#16a085',
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#148f77',
    lineHeight: 20,
  },
});
