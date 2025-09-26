import React, { useState } from 'react';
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

    // Add user message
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

    // Simulate AI response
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
    
    // Check for import/bundling errors first (most specific)
    if (input.includes('Unable to resolve') || input.includes('Web Bundling failed') || input.includes('node_modules')) {
      return analyzeImportError(input);
    }
    
    // Check for other specific error patterns
    if (input.includes('Error:') || input.includes('Failed') || input.includes('Cannot') || input.includes('ReferenceError') || input.includes('SyntaxError')) {
      return analyzeGeneralError(input);
    }
    
    // Greetings
    if (lowerInput.includes('hello') || lowerInput.includes('hi')) {
      return `Hello! 👋 I'm ready to help you with your coding questions. What can I assist you with today?`;
    }
    
    // Code analysis
    if (lowerInput.includes('function') || lowerInput.includes('const') || lowerInput.includes('let') || lowerInput.includes('{')) {
      return analyzeCode(input);
    }
    
    // General error help
    if (lowerInput.includes('error') || lowerInput.includes('bug') || lowerInput.includes('help')) {
      return `🔧 I'm here to help debug!\n\nFor the best help:\n• Share your code\n• Tell me the error message\n• Explain what should happen\n\nI can fix syntax errors, logic issues, and more!`;
    }
    
    // Default response
    return `💬 Thanks for your message! I can help with:\n\n🛠️ Code debugging\n📚 Programming questions\n🔍 Error explanations\n💡 Best practices\n\nWhat specific coding challenge are you facing?`;
  };

  const analyzeImportError = (errorMessage) => {
    // Extract key information from the error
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

**Example Fix**:
\`\`\`javascript
// ❌ Broken:
function test() {
  console.log("hello"
} // Missing closing quote and parenthesis

// ✅ Fixed:
function test() {
  console.log("hello");
}
\`\`\`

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

**Example Fix**:
\`\`\`javascript
// ❌ Error:
console.log(myName); // myName not defined

// ✅ Fixed:
let myName = "John";
console.log(myName);
\`\`\`

**Quick Check**:
- Is the variable declared with \`let\`, \`const\`, or \`var\`?
- Is it spelled exactly the same when used?
- Is it in the right scope?

Show me your code and I'll spot the undefined reference!`;
    }
    
    return `🔍 **Error Analysis**

I can see you're encountering an error. Here's my analysis:

**Error Type**: ${errorMessage.includes('Syntax') ? 'Syntax Error' : errorMessage.includes('Reference') ? 'Reference Error' : 'Runtime Error'}

**Immediate Actions**:
1. **Clear cache**: \`npx expo start --clear\`
2. **Check recent changes**: What did you add/modify last?
3. **Look at error line**: Check the specific line mentioned

**Common Quick Fixes**:
• Fix typos in variable/function names
• Balance brackets and parentheses
• Declare variables before using them
• Import missing dependencies

Paste your code and the full error message for a precise solution!`;
  };

  const analyzeCode = (code) => {
    const issues = [];
    const fixes = [];
    
    // Check for common issues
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

    // Generate fixed code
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

**Suggestions for Enhancement**:
• Add comments to explain complex logic
• Consider error handling with try-catch
• Use descriptive variable names
• Test your code in small sections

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

**Learning Tips**:
• Always match opening/closing brackets
• Double-check function and method spelling  
• Test code frequently to catch errors early
• Use a code editor with syntax highlighting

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
      {/* Header */}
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

      {/* Messages */}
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

      {/* Input Area */}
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

// Import only the screens that actually exist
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

  const navigateToSettings = () => {
    alert('Settings screen coming soon!');
  };

  const navigateToAchievements = () => {
    alert('Achievements screen coming soon!');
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
      default:
        return (
          <InputScreen 
            onNavigateToResult={navigateToResult}
            onNavigateToDashboard={navigateToDashboard}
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
  // Chat styles - FIXED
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
    height: 90, // Fixed height
  },
  backButton: {
    padding: 8,
    minWidth: 60, // Ensure button has space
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
    minWidth: 60, // Balance the back button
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
    width: '100%', // Ensure full width
  },
  botMessageContainer: {
    alignItems: 'flex-start',
  },
  userMessageContainer: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    maxWidth: '85%',
    minWidth: 100, // Minimum width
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
    minHeight: 70, // Fixed minimum height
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
    minHeight: 45, // Minimum height for input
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
});
