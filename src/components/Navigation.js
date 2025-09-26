import React, { useState, useEffect } from 'react';
import { 
  View, 
  StyleSheet, 
  Text, 
  TouchableOpacity, 
  TextInput, 
  ScrollView,
  KeyboardAvoidingView,
  Platform 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Functional ChatbotScreen with chat input
const ChatbotScreen = ({ errorContext, onNavigateBack }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: `👋 Hi! I'm your AI Code Assistant.\n\n${errorContext ? `I can see you're working on a ${errorContext.language} error. Paste your code below and I'll help fix it!` : 'Paste your code or ask me a question!'}`,
      isBot: true,
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = () => {
    if (!inputText.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: inputText,
      isBot: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputText;
    setInputText('');
    setIsLoading(true);

    setTimeout(() => {
      const botResponse = generateResponse(currentInput);
      const botMessage = {
        id: Date.now() + 1,
        text: botResponse,
        isBot: true,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
      setIsLoading(false);
    }, 1500);
  };

  const generateResponse = (input) => {
    const lowerInput = input.toLowerCase();
    
    if (input.includes('Unable to resolve') || input.includes('Web Bundling failed') || input.includes('node_modules')) {
      return analyzeImportError(input);
    }
    
    if (input.includes('Error:') || input.includes('Failed') || input.includes('Cannot') || input.includes('ReferenceError') || input.includes('SyntaxError')) {
      return analyzeGeneralError(input);
    }
    
    if (lowerInput.includes('hello') || lowerInput.includes('hi')) {
      return `Hello! 👋 I'm ready to help you with your coding questions. What can I assist you with today?`;
    }
    
    if (lowerInput.includes('function') || lowerInput.includes('const') || lowerInput.includes('let') || lowerInput.includes('{')) {
      return analyzeCode(input);
    }
    
    if (lowerInput.includes('error') || lowerInput.includes('bug') || lowerInput.includes('help')) {
      return `🔧 I'm here to help debug!\n\nFor the best help:\n• Share your code\n• Tell me the error message\n• Explain what should happen\n\nI can fix syntax errors, logic issues, and more!`;
    }
    
    return `💬 Thanks for your message! I can help with:\n\n🛠️ Code debugging\n📚 Programming questions\n🔍 Error explanations\n💡 Best practices\n\nWhat specific coding challenge are you facing?`;
  };

  const analyzeImportError = (errorMessage) => {
    const filePattern = /Unable to resolve "([^"]+)"/i;
    const fromPattern = /from "([^"]+)"/i;
    
    const fileMatch = errorMessage.match(filePattern);
    const fromMatch = errorMessage.match(fromPattern);
    
    const missingFile = fileMatch ? fileMatch[1] : 'unknown file';
    const sourceFile = fromMatch ? fromMatch[1] : 'unknown source';
    
    if (missingFile.includes('AchievementsScreen') || missingFile.includes('SettingsScreen')) {
      const screenName = missingFile.includes('AchievementsScreen') ? 'AchievementsScreen' : 'SettingsScreen';
      return `🔍 **Import Error Fixed!**

**Problem**: Cannot find ${screenName} file

**Root Cause**: The file \`${missingFile}\` doesn't exist in your project.

**✅ Quick Solution**:

Create \`src/screens/${screenName}.js\`:
\`\`\`javascript
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function ${screenName}({ onNavigateBack }) {
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onNavigateBack} style={styles.backButton}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>
      
      <Text style={styles.title}>${screenName.replace('Screen', '')}</Text>
      <Text style={styles.subtitle}>Coming soon...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#1a1a1a', 
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center'
  },
  backButton: {
    position: 'absolute',
    top: 60,
    left: 20,
    padding: 10
  },
  backText: { color: '#3498db', fontSize: 16, fontWeight: 'bold' },
  title: { color: '#ecf0f1', fontSize: 24, fontWeight: 'bold', marginBottom: 10 },
  subtitle: { color: '#bdc3c7', fontSize: 16 }
});
\`\`\`

**Then clear cache**: \`npx expo start --clear\`

**Why this works**: React Native needs exact file paths. Creating the missing file resolves the import error.`;
    }
    
    return `🔍 **Import/Bundling Error Solution**

**Problem**: ${missingFile} cannot be found

**Quick Fixes**:
1. **Check file exists**: Verify the file is at the correct path
2. **Create missing file**: Make the file if it doesn't exist
3. **Fix import path**: Update to correct file location
4. **Add file extension**: Try adding .js to import
5. **Clear cache**: Run \`npx expo start --clear\`

**File Structure**:
- Looking in: \`${sourceFile}\`
- Missing: \`${missingFile}\`

**Most likely solution**: Create the missing file or fix the import path.

Need help creating the specific file?`;
  };

  const analyzeGeneralError = (errorMessage) => {
    const lowerError = errorMessage.toLowerCase();
    
    if (lowerError.includes('syntaxerror') || lowerError.includes('unexpected token')) {
      return `🔍 **Syntax Error Fixed!**

**Problem**: Code doesn't follow JavaScript/React syntax rules

**Common Causes & Solutions**:
• **Missing brackets**: Every \`{\` needs a \`}\`
• **Missing parentheses**: Every \`(\` needs a \`)\`  
• **Unclosed strings**: Check for missing quotes \`"\` or \`'\`
• **Typos**: \`consol.log\` should be \`console.log\`

**Quick Debug Steps**:
1. Count your brackets: { } ( ) [ ]
2. Check line mentioned in error
3. Look for typos in keywords
4. Ensure strings have closing quotes

Paste your broken code and I'll identify the exact syntax issue!`;
    }
    
    if (lowerError.includes('referenceerror') || lowerError.includes('not defined')) {
      return `🔍 **Reference Error Fixed!**

**Problem**: Using a variable/function that doesn't exist

**Common Solutions**:
• **Declare before use**: \`let myVar = "value";\`
• **Check spelling**: \`userName\` vs \`username\`
• **Import missing functions**: \`import { func } from './file'\`
• **Check scope**: Variable might not be accessible

Show me your code and I'll spot the undefined reference!`;
    }
    
    return `🔍 **Error Analysis**

I can see you're encountering an error. Here's my analysis:

**Error Type**: ${errorMessage.includes('Syntax') ? 'Syntax Error' : errorMessage.includes('Reference') ? 'Reference Error' : 'Runtime Error'}

**Immediate Actions**:
1. **Clear cache**: \`npx expo start --clear\`
2. **Check recent changes**: What did you add/modify last?
3. **Look at error line**: Check the specific line mentioned

Paste your code and the full error message for a precise solution!`;
  };

  const analyzeCode = (code) => {
    const issues = [];
    const fixes = [];
    
    if (code.includes('consol.log')) {
      issues.push('• Typo: "consol.log" should be "console.log"');
      fixes.push('• Change \`consol.log\` to \`console.log\`');
    }
    
    const openBraces = (code.match(/{/g) || []).length;
    const closeBraces = (code.match(/}/g) || []).length;
    if (openBraces !== closeBraces) {
      issues.push('• Mismatched curly braces { }');
      fixes.push(openBraces > closeBraces ? '• Add missing closing brace }' : '• Remove extra opening brace {');
    }
    
    const openParens = (code.match(/\(/g) || []).length;
    const closeParens = (code.match(/\)/g) || []).length;
    if (openParens !== closeParens) {
      issues.push('• Mismatched parentheses ( )');
      fixes.push(openParens > closeParens ? '• Add missing closing parenthesis )' : '• Remove extra opening parenthesis (');
    }
    
    if (code.includes('function') && !code.includes('return') && !code.includes('console')) {
      issues.push('• Function might need a return statement or action');
      fixes.push('• Add return statement or console.log() to make function useful');
    }

    let fixedCode = code.replace(/consol\.log/g, 'console.log');
    if (openBraces > closeBraces) {
      fixedCode += '\n' + '}'.repeat(openBraces - closeBraces);
    }

    if (issues.length === 0) {
      return `🔍 **Code Analysis: Looking Good! ✅**

Your code structure appears correct! Here's what I found:

**Strengths**:
• Proper syntax structure
• Balanced brackets and parentheses  
• No obvious typos detected

**Code Quality**: High - No issues detected!

Need help with a specific functionality or have questions about any part?`;
    }

    return `🔍 **Code Analysis Complete**

**Issues Found**:
${issues.join('\n')}

**How to Fix**:
${fixes.join('\n')}

**✅ Fixed Code**:
\`\`\`javascript
${fixedCode}
\`\`\`

Want me to explain any of these fixes in detail?`;
  };

  const renderMessage = (message) => (
    <View
      key={message.id}
      style={[
        styles.messageContainer,
        message.isBot ? styles.botMessageContainer : styles.userMessageContainer
      ]}
    >
      <View
        style={[
          styles.messageBubble,
          message.isBot ? styles.botMessage : styles.userMessage
        ]}
      >
        {message.isBot && <Text style={styles.botIcon}>🤖</Text>}
        <Text style={[styles.messageText, { color: message.isBot ? '#ecf0f1' : 'white' }]}>
          {message.text}
        </Text>
        <Text style={styles.timestamp}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.chatContainer}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={onNavigateBack}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>💬 AI Code Assistant</Text>
        <View style={styles.statusIndicator}>
          <View style={styles.onlineStatus} />
          <Text style={styles.statusText}>Online</Text>
        </View>
      </View>

      <ScrollView style={styles.messagesContainer} contentContainerStyle={styles.messagesContent}>
        {messages.map(renderMessage)}
        
        {isLoading && (
          <View style={styles.loadingContainer}>
            <View style={styles.loadingBubble}>
              <Text style={styles.botIcon}>🤖</Text>
              <Text style={styles.loadingText}>Analyzing your code...</Text>
            </View>
          </View>
        )}
      </ScrollView>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            placeholder="Type your message or paste your code..."
            placeholderTextColor="#bdc3c7"
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxHeight={100}
          />
          <TouchableOpacity 
            style={[styles.sendButton, { opacity: inputText.trim() ? 1 : 0.5 }]}
            onPress={sendMessage}
            disabled={!inputText.trim() || isLoading}
          >
            <Text style={styles.sendButtonText}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

// INLINE COMPONENTS - No external imports needed
const AchievementsScreen = ({ onNavigateBack }) => (
  <ScrollView style={[styles.container]}>
    <View style={styles.screenHeader}>
      <TouchableOpacity onPress={onNavigateBack} style={styles.screenBackButton}>
        <Text style={styles.screenBackText}>← Back to Dashboard</Text>
      </TouchableOpacity>
      <Text style={styles.screenTitle}>🏆 Achievements</Text>
      <Text style={styles.screenSubtitle}>Your coding milestones</Text>
    </View>
    
    <View style={styles.achievementCard}>
      <Text style={styles.achievementIcon}>🎯</Text>
      <Text style={styles.achievementTitle}>First Steps</Text>
      <Text style={styles.achievementDesc}>You started your coding journey!</Text>
      <Text style={styles.achievementStatus}>✅ Unlocked</Text>
    </View>

    <View style={styles.achievementCard}>
      <Text style={styles.achievementIcon}>🚀</Text>
      <Text style={styles.achievementTitle}>Error Analyzer</Text>
      <Text style={styles.achievementDesc}>Analyzed your first error</Text>
      <Text style={styles.achievementStatus}>✅ Unlocked</Text>
    </View>

    <View style={styles.achievementCard}>
      <Text style={styles.achievementIcon}>🧠</Text>
      <Text style={styles.achievementTitle}>AI Assistant User</Text>
      <Text style={styles.achievementDesc}>Used the AI chatbot</Text>
      <Text style={styles.achievementStatus}>🔒 Locked</Text>
    </View>

    <View style={styles.comingSoonCard}>
      <Text style={styles.comingSoonText}>More achievements coming soon! Keep using the app to unlock new milestones.</Text>
    </View>
  </ScrollView>
);

const SettingsScreen = ({ onNavigateBack }) => (
  <ScrollView style={[styles.container]}>
    <View style={styles.screenHeader}>
      <TouchableOpacity onPress={onNavigateBack} style={styles.screenBackButton}>
        <Text style={styles.screenBackText}>← Back to Dashboard</Text>
      </TouchableOpacity>
      <Text style={styles.screenTitle}>⚙️ Settings</Text>
      <Text style={styles.screenSubtitle}>Customize your experience</Text>
    </View>
    
    <View style={styles.settingCard}>
      <Text style={styles.settingIcon}>🌙</Text>
      <Text style={styles.settingTitle}>Dark Mode</Text>
      <Text style={styles.settingDesc}>Currently enabled</Text>
    </View>

    <View style={styles.settingCard}>
      <Text style={styles.settingIcon}>🔔</Text>
      <Text style={styles.settingTitle}>Notifications</Text>
      <Text style={styles.settingDesc}>Get learning reminders</Text>
    </View>

    <View style={styles.settingCard}>
      <Text style={styles.settingIcon}>📊</Text>
      <Text style={styles.settingTitle}>Analytics</Text>
      <Text style={styles.settingDesc}>Track your progress</Text>
    </View>

    <View style={styles.comingSoonCard}>
      <Text style={styles.comingSoonText}>More settings options coming in future updates!</Text>
    </View>
  </ScrollView>
);

// DETAILED ANALYSIS SCREEN - ADDED
const DetailedAnalysisScreen = ({ errorText, onNavigateBack, onNavigateToDashboard, onNavigateToSettings, onNavigateToAchievements }) => {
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

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.screenHeader, { backgroundColor: theme.cardBackground }]}>
        <TouchableOpacity onPress={onNavigateBack} style={styles.screenBackButton}>
          <Text style={[styles.screenBackText, { color: theme.accent }]}>← Back to Results</Text>
        </TouchableOpacity>
        <Text style={[styles.screenTitle, { color: theme.primary }]}>🔍 Deep Dive Analysis</Text>
        <Text style={[styles.screenSubtitle, { color: theme.secondary }]}>Comprehensive error breakdown</Text>
      </View>

      {/* Error Overview */}
      <View style={[styles.analysisSection, { backgroundColor: theme.cardBackground }]}>
        <Text style={[styles.analysisSectionTitle, { color: theme.primary }]}>📋 Error Overview</Text>
        <View style={[styles.errorBox, { backgroundColor: isDarkMode ? '#2c1810' : '#fff3cd', borderColor: theme.warning }]}>
          <Text style={[styles.errorText, { color: isDarkMode ? '#f39c12' : '#856404' }]}>{errorText}</Text>
        </View>
      </View>

      {/* Error Classification */}
      <View style={[styles.analysisSection, { backgroundColor: theme.cardBackground }]}>
        <Text style={[styles.analysisSectionTitle, { color: theme.primary }]}>🏷️ Error Classification</Text>
        <View style={styles.classificationGrid}>
          <View style={[styles.classificationCard, { backgroundColor: isDarkMode ? '#0f2419' : '#e8f6f3' }]}>
            <Text style={[styles.classificationTitle, { color: theme.success }]}>Type</Text>
            <Text style={[styles.classificationValue, { color: theme.success }]}>
              {errorText && errorText.toLowerCase().includes('syntax') ? 'Syntax Error' :
               errorText && errorText.toLowerCase().includes('reference') ? 'Reference Error' :
               errorText && errorText.toLowerCase().includes('type') ? 'Type Error' : 'Runtime Error'}
            </Text>
          </View>
          <View style={[styles.classificationCard, { backgroundColor: isDarkMode ? '#2a1810' : '#fdf2e9' }]}>
            <Text style={[styles.classificationTitle, { color: theme.warning }]}>Severity</Text>
            <Text style={[styles.classificationValue, { color: theme.warning }]}>
              {errorText && errorText.toLowerCase().includes('syntax') ? 'High' :
               errorText && errorText.toLowerCase().includes('warning') ? 'Low' : 'Medium'}
            </Text>
          </View>
        </View>
      </View>

      {/* Root Cause Analysis */}
      <View style={[styles.analysisSection, { backgroundColor: theme.cardBackground }]}>
        <Text style={[styles.analysisSectionTitle, { color: theme.primary }]}>🔎 Root Cause Analysis</Text>
        
        <View style={[styles.causeCard, { borderLeftColor: theme.accent, backgroundColor: isDarkMode ? '#1a2332' : '#f8f9ff' }]}>
          <Text style={[styles.causeTitle, { color: theme.accent }]}>💡 Primary Cause</Text>
          <Text style={[styles.causeText, { color: theme.text }]}>
            {errorText && errorText.toLowerCase().includes('syntax') ? 
              'Missing or incorrect syntax elements like brackets, parentheses, or semicolons.' :
              errorText && errorText.toLowerCase().includes('reference') ?
              'Variable or function used before declaration or outside its scope.' :
              'Type mismatch or inappropriate operation on data type.'}
          </Text>
        </View>

        <View style={[styles.causeCard, { borderLeftColor: theme.warning, backgroundColor: isDarkMode ? '#2a1810' : '#fdf2e9' }]}>
          <Text style={[styles.causeTitle, { color: theme.warning }]}>⚠️ Contributing Factors</Text>
          <Text style={[styles.causeText, { color: theme.text }]}>
            • Code structure and organization{'\n'}
            • Variable naming conventions{'\n'}
            • Missing error handling{'\n'}
            • Insufficient input validation
          </Text>
        </View>
      </View>

      {/* Step-by-Step Solution */}
      <View style={[styles.analysisSection, { backgroundColor: theme.cardBackground }]}>
        <Text style={[styles.analysisSectionTitle, { color: theme.primary }]}>🛠️ Step-by-Step Solution</Text>
        
        {[
          { step: 1, title: "Identify the Problem", desc: "Locate the exact line and understand what went wrong" },
          { step: 2, title: "Analyze the Context", desc: "Check surrounding code and variable declarations" },
          { step: 3, title: "Apply the Fix", desc: "Implement the specific solution for this error type" },
          { step: 4, title: "Test & Validate", desc: "Run the code and verify the error is resolved" },
          { step: 5, title: "Prevent Recurrence", desc: "Add safeguards to prevent similar issues" }
        ].map((item, index) => (
          <View key={index} style={[styles.solutionStep, { borderColor: theme.border }]}>
            <View style={[styles.stepNumber, { backgroundColor: theme.accent }]}>
              <Text style={styles.stepNumberText}>{item.step}</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={[styles.stepTitle, { color: theme.primary }]}>{item.title}</Text>
              <Text style={[styles.stepDesc, { color: theme.secondary }]}>{item.desc}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Best Practices */}
      <View style={[styles.analysisSection, { backgroundColor: theme.cardBackground }]}>
        <Text style={[styles.analysisSectionTitle, { color: theme.primary }]}>✨ Best Practices</Text>
        
        {[
          "Always declare variables before using them",
          "Use meaningful variable and function names",
          "Add proper error handling with try-catch blocks",
          "Test your code frequently in small increments",
          "Use a code editor with syntax highlighting",
          "Follow consistent coding style and formatting"
        ].map((practice, index) => (
          <View key={index} style={[styles.practiceItem, { borderColor: theme.border }]}>
            <Text style={[styles.practiceIcon, { color: theme.success }]}>✓</Text>
            <Text style={[styles.practiceText, { color: theme.text }]}>{practice}</Text>
          </View>
        ))}
      </View>

      {/* Learning Resources */}
      <View style={[styles.analysisSection, { backgroundColor: theme.cardBackground }]}>
        <Text style={[styles.analysisSectionTitle, { color: theme.primary }]}>📚 Learning Resources</Text>
        
        <TouchableOpacity style={[styles.resourceCard, { backgroundColor: isDarkMode ? '#1a2332' : '#f8f9ff' }]}>
          <Text style={[styles.resourceIcon]}>📖</Text>
          <View style={styles.resourceContent}>
            <Text style={[styles.resourceTitle, { color: theme.accent }]}>Documentation</Text>
            <Text style={[styles.resourceDesc, { color: theme.secondary }]}>Official language documentation and guides</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.resourceCard, { backgroundColor: isDarkMode ? '#1a2332' : '#f8f9ff' }]}>
          <Text style={[styles.resourceIcon]}>🎥</Text>
          <View style={styles.resourceContent}>
            <Text style={[styles.resourceTitle, { color: theme.accent }]}>Video Tutorials</Text>
            <Text style={[styles.resourceDesc, { color: theme.secondary }]}>Step-by-step video explanations</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.resourceCard, { backgroundColor: isDarkMode ? '#1a2332' : '#f8f9ff' }]}>
          <Text style={[styles.resourceIcon]}>💬</Text>
          <View style={styles.resourceContent}>
            <Text style={[styles.resourceTitle, { color: theme.accent }]}>Community Forums</Text>
            <Text style={[styles.resourceDesc, { color: theme.secondary }]}>Get help from other developers</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtonsContainer}>
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: theme.success }]}
          onPress={onNavigateToAchievements}
        >
          <Text style={styles.actionButtonText}>🏆 View Progress</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: theme.accent }]}
          onPress={onNavigateToDashboard}
        >
          <Text style={styles.actionButtonText}>📊 Dashboard</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

// FIXED: Only import existing screens
import InputScreen from '../screens/InputScreen';
import ResultScreen from '../screens/ResultScreen';
import DashboardScreen from '../screens/DashboardScreen';

export default function Navigation() {
  const [currentScreen, setCurrentScreen] = useState('input');
  const [result, setResult] = useState(null);
  const [detailedAnalysisData, setDetailedAnalysisData] = useState(null);
  const [chatbotContext, setChatbotContext] = useState(null);

  const navigateToResult = (analysisResult) => {
    setResult(analysisResult);
    setCurrentScreen('result');
  };

  const navigateToInput = () => {
    setCurrentScreen('input');
  };

  const navigateToDashboard = () => {
    setCurrentScreen('dashboard');
  };

  const navigateToDetailed = (errorText) => {
    setDetailedAnalysisData(errorText);
    setCurrentScreen('detailed');
  };

  // FIXED: No more alerts - proper navigation
  const navigateToSettings = () => {
    console.log('Navigating to settings');
    setCurrentScreen('settings');
  };

  const navigateToAchievements = () => {
    console.log('Navigating to achievements');
    setCurrentScreen('achievements');
  };

  const navigateToChatbot = (errorContext) => {
    console.log('Navigating to chatbot with context:', errorContext);
    setChatbotContext(errorContext);
    setCurrentScreen('chatbot');
  };

  const navigateBack = () => {
    switch (currentScreen) {
      case 'result':
        setCurrentScreen('input');
        break;
      case 'detailed':
        setCurrentScreen('result');
        break;
      case 'dashboard':
        setCurrentScreen('input');
        break;
      case 'chatbot':
        setCurrentScreen('result');
        break;
      case 'achievements':
        setCurrentScreen('dashboard');
        break;
      case 'settings':
        setCurrentScreen('dashboard');
        break;
      default:
        setCurrentScreen('input');
    }
  };

  const renderScreen = () => {
    console.log('Current screen:', currentScreen);
    
    switch (currentScreen) {
      case 'input':
        return (
          <InputScreen 
            onNavigateToResult={navigateToResult}
            onNavigateToDashboard={navigateToDashboard}
            onNavigateToAchievements={navigateToAchievements}
            onNavigateToSettings={navigateToSettings}
          />
        );
      case 'result':
        return (
          <ResultScreen 
            result={result}
            onNavigateBack={navigateToInput}
            onNavigateToDashboard={navigateToDashboard}
            onNavigateToDetailed={navigateToDetailed}
            onNavigateToSettings={navigateToSettings}
            onNavigateToAchievements={navigateToAchievements}
            onNavigateToChatbot={navigateToChatbot}
          />
        );
      case 'dashboard':
        return (
          <DashboardScreen 
            onNavigateBack={navigateToInput}
            onNavigateToError={navigateToResult}
            onNavigateToSettings={navigateToSettings}
            onNavigateToAchievements={navigateToAchievements}
          />
        );
      case 'chatbot':
        return (
          <ChatbotScreen 
            errorContext={chatbotContext}
            onNavigateBack={navigateBack}
          />
        );
      case 'achievements':
        return (
          <AchievementsScreen 
            onNavigateBack={navigateBack}
          />
        );
      case 'settings':
        return (
          <SettingsScreen 
            onNavigateBack={navigateBack}
          />
        );
      case 'detailed':  // ADDED CASE FOR DETAILED ANALYSIS
        return (
          <DetailedAnalysisScreen 
            errorText={detailedAnalysisData}
            onNavigateBack={navigateBack}
            onNavigateToDashboard={navigateToDashboard}
            onNavigateToSettings={navigateToSettings}
            onNavigateToAchievements={navigateToAchievements}
          />
        );
      default:
        return (
          <InputScreen 
            onNavigateToResult={navigateToResult}
            onNavigateToDashboard={navigateToDashboard}
            onNavigateToAchievements={navigateToAchievements}
            onNavigateToSettings={navigateToSettings}
          />
        );
    }
  };

  return (
    <View style={styles.container}>
      {renderScreen()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  // Chat styles
  chatContainer: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 15,
    paddingTop: 50,
    backgroundColor: '#2d2d2d',
    borderBottomWidth: 1,
    borderBottomColor: '#404040',
    height: 90,
  },
  backButton: {
    padding: 8,
    minWidth: 60,
  },
  backButtonText: {
    color: '#3498db',
    fontSize: 16,
    fontWeight: 'bold',
  },
  headerTitle: {
    color: '#ecf0f1',
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 60,
  },
  onlineStatus: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2ecc71',
    marginRight: 5,
  },
  statusText: {
    color: '#bdc3c7',
    fontSize: 12,
  },
  messagesContainer: {
    flex: 1,
    paddingHorizontal: 15,
  },
  messagesContent: {
    paddingVertical: 15,
  },
  messageContainer: {
    marginBottom: 15,
    width: '100%',
  },
  botMessageContainer: {
    alignItems: 'flex-start',
  },
  userMessageContainer: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    maxWidth: '85%',
    minWidth: 100,
    borderRadius: 18,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  botMessage: {
    backgroundColor: '#2d2d2d',
    borderBottomLeftRadius: 5,
  },
  userMessage: {
    backgroundColor: '#3498db',
    borderBottomRightRadius: 5,
  },
  botIcon: {
    fontSize: 16,
    marginBottom: 5,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  timestamp: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 8,
    textAlign: 'right',
  },
  loadingContainer: {
    alignItems: 'flex-start',
    marginBottom: 15,
    width: '100%',
  },
  loadingBubble: {
    backgroundColor: '#2d2d2d',
    borderRadius: 18,
    borderBottomLeftRadius: 5,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: '85%',
  },
  loadingText: {
    color: '#ecf0f1',
    fontSize: 14,
    marginLeft: 10,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 15,
    paddingVertical: 15,
    backgroundColor: '#2d2d2d',
    borderTopWidth: 1,
    borderTopColor: '#404040',
    minHeight: 70,
  },
  textInput: {
    flex: 1,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#555',
    backgroundColor: '#404040',
    paddingHorizontal: 20,
    paddingVertical: 12,
    fontSize: 16,
    color: '#ecf0f1',
    marginRight: 10,
    maxHeight: 100,
    minHeight: 45,
  },
  sendButton: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: '#9b59b6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  // Screen styles
  screenHeader: {
    padding: 20,
    paddingTop: 60,
    alignItems: 'center',
  },
  screenBackButton: {
    position: 'absolute',
    top: 70,
    left: 20,
    padding: 10,
  },
  screenBackText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  screenSubtitle: {
    fontSize: 16,
  },
  // Achievement styles
  achievementCard: {
    backgroundColor: '#2d2d2d',
    margin: 20,
    marginBottom: 10,
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  achievementIcon: {
    fontSize: 32,
    marginBottom: 10,
  },
  achievementTitle: {
    color: '#ecf0f1',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  achievementDesc: {
    color: '#bdc3c7',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 10,
  },
  achievementStatus: {
    color: '#2ecc71',
    fontSize: 12,
    fontWeight: 'bold',
  },
  // Setting styles
  settingCard: {
    backgroundColor: '#2d2d2d',
    margin: 20,
    marginBottom: 10,
    padding: 20,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIcon: {
    fontSize: 24,
    marginRight: 15,
  },
  settingTitle: {
    color: '#ecf0f1',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
    flex: 1,
  },
  settingDesc: {
    color: '#bdc3c7',
    fontSize: 12,
  },
  // Coming soon card
  comingSoonCard: {
    backgroundColor: '#2d2d2d',
    margin: 20,
    padding: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#404040',
    borderStyle: 'dashed',
  },
  comingSoonText: {
    color: '#bdc3c7',
    fontSize: 14,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  // DETAILED ANALYSIS STYLES - ADDED
  analysisSection: {
    margin: 20,
    marginBottom: 10,
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  analysisSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  errorBox: {
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
  },
  errorText: {
    fontSize: 14,
    fontFamily: 'monospace',
    lineHeight: 20,
  },
  classificationGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  classificationCard: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  classificationTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  classificationValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  causeCard: {
    padding: 15,
    borderLeftWidth: 4,
    borderRadius: 8,
    marginBottom: 10,
  },
  causeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  causeText: {
    fontSize: 14,
    lineHeight: 20,
  },
  solutionStep: {
    flexDirection: 'row',
    padding: 15,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 10,
  },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  stepNumberText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  stepDesc: {
    fontSize: 14,
    lineHeight: 18,
  },
  practiceItem: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  practiceIcon: {
    fontSize: 16,
    marginRight: 12,
    fontWeight: 'bold',
  },
  practiceText: {
    fontSize: 14,
    flex: 1,
  },
  resourceCard: {
    flexDirection: 'row',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  resourceIcon: {
    fontSize: 24,
    marginRight: 15,
  },
  resourceContent: {
    flex: 1,
  },
  resourceTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  resourceDesc: {
    fontSize: 12,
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
});
