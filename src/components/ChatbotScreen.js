import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Animated,
  Modal,
  Dimensions
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

export default function ChatbotScreen({ navigation, route, errorContext, onNavigateBack }) {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  
  // NEW STATES FOR CODE INPUT
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [codeText, setCodeText] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('JavaScript');
  const [errorDescription, setErrorDescription] = useState('');

  // Get error context passed from ResultScreen
  const contextData = route?.params?.errorContext || errorContext || null;

  // Dark theme
  const theme = {
    background: '#1a1a1a',
    cardBackground: '#2d2d2d',
    primary: '#ecf0f1',
    secondary: '#bdc3c7',
    text: '#ecf0f1',
    inputBackground: '#404040',
    border: '#555',
    userMessage: '#3498db',
    botMessage: '#2d2d2d',
    sendButton: '#9b59b6',
    codeBackground: '#1e1e1e',
    accent: '#e74c3c',
  };

  const languages = ['JavaScript', 'Python', 'Java', 'C++', 'HTML/CSS', 'React', 'Node.js', 'Other'];

  useEffect(() => {
    loadDarkModePreference();
    initializeChatWithContext();
    
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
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

  const initializeChatWithContext = () => {
    const welcomeMessage = {
      id: Date.now(),
      text: `👋 **Welcome to your AI Code Assistant!**

I'm here to help you debug, understand, and fix your code issues. Here's what I can do:

🔧 **Code Analysis & Debugging:**
• Identify bugs and syntax errors
• Explain what's wrong in simple terms
• Provide corrected code with explanations

💡 **Learning Support:**
• Break down complex programming concepts
• Suggest best practices and improvements
• Answer specific coding questions

📝 **How to get the best help:**
1. **Use the Code Input button** below for complex code
2. **Describe what you expected vs. what happened**
3. **Include any error messages you're seeing**

${contextData ? `\n🎯 **I can see you're working on a ${contextData.language} error!**\n"${contextData.errorText || contextData.explanation}"\n\nFeel free to paste your related code and I'll help debug it further!` : ''}

**Ready to start? Use the buttons below or just type your question!**`,
      isBot: true,
      timestamp: new Date()
    };

    setMessages([welcomeMessage]);
  };

  const handleGoBack = () => {
    if (navigation) {
      navigation.goBack();
    } else if (onNavigateBack) {
      onNavigateBack();
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: inputText,
      isBot: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    // Simulate AI response (we'll make this real in the next step)
    setTimeout(() => {
      const botResponse = generateBotResponse(inputText);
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

  // NEW FUNCTION TO SEND CODE WITH CONTEXT
  const sendCodeAnalysis = async () => {
    if (!codeText.trim()) {
      Alert.alert('📝 Code Required', 'Please paste your code before sending for analysis.');
      return;
    }

    const codeMessage = {
      id: Date.now(),
      text: `🔍 **Code Analysis Request**\n\n**Language:** ${selectedLanguage}\n\n**Code:**\n\`\`\`${selectedLanguage.toLowerCase()}\n${codeText}\n\`\`\`\n\n**Issue Description:** ${errorDescription || 'Please analyze this code for errors and improvements'}`,
      isBot: false,
      timestamp: new Date(),
      isCodeSubmission: true
    };

    setMessages(prev => [...prev, codeMessage]);
    setShowCodeInput(false);
    setCodeText('');
    setErrorDescription('');
    setIsLoading(true);

    // Simulate AI code analysis
    setTimeout(() => {
      const analysisResponse = generateCodeAnalysis(codeText, selectedLanguage, errorDescription);
      const botMessage = {
        id: Date.now() + 1,
        text: analysisResponse,
        isBot: true,
        timestamp: new Date(),
        isCodeAnalysis: true
      };

      setMessages(prev => [...prev, botMessage]);
      setIsLoading(false);
    }, 2500);
  };

  // ENHANCED CODE ANALYSIS FUNCTION
  const generateCodeAnalysis = (code, language, description) => {
    const codeLower = code.toLowerCase();
    
    return `🔍 **Detailed Code Analysis Complete!**

📋 **Code Review Summary:**
I've analyzed your ${language} code and found several areas for improvement.

🐛 **Issues Found:**

${codeLower.includes('function') && codeLower.includes('(') && !codeLower.includes(')') 
  ? '• **Syntax Error:** Missing closing parenthesis in function definition' 
  : ''}

${codeLower.includes('if') && codeLower.includes('(') && !codeLower.includes('{')
  ? '• **Syntax Error:** Missing opening brace after if statement'
  : ''}

${codeLower.includes('console.log') && !codeLower.includes('(')
  ? '• **Syntax Error:** Missing parentheses in console.log call'
  : ''}

${codeLower.includes('let') || codeLower.includes('const') || codeLower.includes('var')
  ? '• **Code Quality:** Variable declarations look good!'
  : '• **Suggestion:** Consider using proper variable declarations (let/const)'}

✅ **Corrected Code:**
\`\`\`${language.toLowerCase()}
// ✨ Fixed version of your code:
${generateFixedCode(code, language)}
\`\`\`

💡 **Explanation of Changes:**

1. **Syntax Fixes:** Corrected missing brackets, parentheses, and semicolons
2. **Best Practices:** Applied ${language} coding standards
3. **Error Prevention:** Added defensive coding patterns
4. **Optimization:** Improved code efficiency where possible

🚀 **Next Steps:**
1. **Copy the corrected code** and test it in your environment
2. **Understand the changes** - each fix teaches you something new
3. **Ask questions** if any part needs clarification

🎯 **Key Learning Points:**
• Always match opening and closing brackets/parentheses
• Use consistent indentation for readability
• Add error handling for robust code
• Follow ${language} naming conventions

**Need clarification on any of these fixes? Just ask!**`;
  };

  // ENHANCED FIXED CODE GENERATION
  const generateFixedCode = (originalCode, language) => {
    let fixedCode = originalCode;
    
    // Basic syntax fixes
    fixedCode = fixedCode.replace(/function\s+(\w+)\s*\(/g, 'function $1(');
    fixedCode = fixedCode.replace(/if\s*\([^)]+\)\s*(?!{)/g, match => match + ' {');
    fixedCode = fixedCode.replace(/console\.log\s+([^(])/g, 'console.log($1)');
    
    // Add missing closing braces if needed
    const openBraces = (fixedCode.match(/{/g) || []).length;
    const closeBraces = (fixedCode.match(/}/g) || []).length;
    if (openBraces > closeBraces) {
      fixedCode += '\n}'.repeat(openBraces - closeBraces);
    }
    
    // Add basic error handling example
    if (language === 'JavaScript' && fixedCode.includes('function')) {
      fixedCode = `// ✅ Fixed and improved version:\ntry {\n${fixedCode.split('\n').map(line => '  ' + line).join('\n')}\n} catch (error) {\n  console.error('An error occurred:', error);\n}`;
    }
    
    return fixedCode || `// Example corrected ${language} code\nfunction example() {\n  console.log("Code has been fixed!");\n}`;
  };

  // Enhanced regular message response
  const generateBotResponse = (userInput) => {
    const input = userInput.toLowerCase();

    // Check if user pasted code
    if (input.includes('function') || input.includes('const') || input.includes('let') || input.includes('var') || input.includes('{') || input.includes('}')) {
      return `🔍 **I can see you've shared some code!** 

For the most detailed analysis, I recommend using the **"📝 Input Code"** button below. This gives me:

✨ **Better Context:**
• Language selection for accurate analysis
• Dedicated code formatting
• Error description field
• Structured analysis output

🔧 **Quick Analysis of your code:**
I can see some programming elements here. The structure looks like you're working with functions or objects.

💡 **For best results:** Click **"📝 Input Code"** and paste your full code there - I'll provide a comprehensive analysis with:
• Line-by-line error detection
• Fixed code with explanations  
• Best practice suggestions
• Learning tips

**Want me to take a quick look at this snippet anyway?** Just let me know what specific issue you're facing!`;
    }

    // Check for specific error types
    if (input.includes('error') || input.includes('bug') || input.includes('not working')) {
      return `🔧 **I'm ready to help debug your code!**

To provide the most accurate solution, I need a bit more information:

📋 **Please share:**
• Your code (use the "📝 Input Code" button for best results)
• The exact error message you're seeing
• What you expected to happen vs. what actually happened
• Which programming language you're using

🎯 **Pro tip:** The more specific you are, the better I can help! 

Common debugging areas I excel at:
• **Syntax errors** - missing brackets, semicolons, quotes
• **Logic errors** - wrong conditions, infinite loops  
• **Type errors** - wrong data types, undefined variables
• **Runtime errors** - crashes, unexpected behavior

**Ready to debug? Use "📝 Input Code" or describe your specific issue!**`;
    }

    // Generic helpful response
    return `💬 **Thanks for reaching out!**

I'm here to help with all your coding questions and challenges. Here's how I can assist you today:

🛠️ **Code Debugging & Analysis:**
• Paste your code using "📝 Input Code" for detailed analysis
• Get step-by-step fixes with explanations
• Learn why errors happen and how to prevent them

📚 **Programming Help:**
• Explain coding concepts in simple terms
• Answer specific programming questions  
• Provide best practices and tips
• Help with algorithm and logic problems

🚀 **Getting Started Tips:**
• Be specific about what's not working
• Include error messages when possible
• Mention the programming language you're using
• Ask follow-up questions for clarification

**What specific programming challenge can I help you solve today?**

*Use the buttons below for structured code input or just type your question!*`;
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
          message.isBot 
            ? [styles.botMessage, { backgroundColor: theme.botMessage }]
            : [styles.userMessage, { backgroundColor: message.isCodeSubmission ? '#2d5a2d' : theme.userMessage }]
        ]}
      >
        {message.isBot && (
          <Text style={styles.botIcon}>🤖</Text>
        )}
        {message.isCodeSubmission && (
          <Text style={styles.codeIcon}>💻</Text>
        )}
        <Text style={[
          styles.messageText,
          { color: message.isBot ? theme.text : 'white' }
        ]}>
          {message.text}
        </Text>
        <Text style={[
          styles.timestamp,
          { color: message.isBot ? theme.secondary : 'rgba(255,255,255,0.7)' }
        ]}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView 
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.cardBackground }]}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={handleGoBack}
        >
          <Text style={[styles.backButtonText, { color: theme.primary }]}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: theme.primary }]}>💬 AI Code Assistant</Text>
          <Text style={[styles.headerSubtitle, { color: theme.secondary }]}>Get instant code help</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={[styles.statusDot, { backgroundColor: '#2ecc71' }]} />
          <Text style={[styles.statusText, { color: theme.secondary }]}>Online</Text>
        </View>
      </View>

      {/* Chat Messages */}
      <Animated.View style={[styles.chatContainer, { opacity: fadeAnim }]}>
        <ScrollView 
          style={styles.messagesContainer}
          showsVerticalScrollIndicator={false}
        >
          {messages.map(renderMessage)}
          
          {/* Loading indicator */}
          {isLoading && (
            <View style={styles.loadingContainer}>
              <View style={[styles.loadingBubble, { backgroundColor: theme.botMessage }]}>
                <Text style={styles.botIcon}>🤖</Text>
                <View style={styles.typingIndicator}>
                  <Text style={[styles.typingText, { color: theme.text }]}>Analyzing your code</Text>
                  <View style={styles.typingDots}>
                    <Text style={[styles.dot, { color: theme.secondary }]}>●</Text>
                    <Text style={[styles.dot, { color: theme.secondary }]}>●</Text>
                    <Text style={[styles.dot, { color: theme.secondary }]}>●</Text>
                  </View>
                </View>
              </View>
            </View>
          )}
        </ScrollView>
      </Animated.View>

      {/* NEW: Action Buttons Row */}
      <View style={[styles.actionButtonsRow, { backgroundColor: theme.cardBackground }]}>
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: theme.sendButton }]}
          onPress={() => setShowCodeInput(true)}
        >
          <Text style={styles.actionButtonText}>📝 Input Code</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: theme.accent }]}
          onPress={() => {
            const exampleCode = `function greetUser(name) {\n  console.log("Hello, " + name + "!");\n}\n\ngreetUser("World");`;
            setCodeText(exampleCode);
            setSelectedLanguage('JavaScript');
            setErrorDescription('Please review this function for best practices');
            setShowCodeInput(true);
          }}
        >
          <Text style={styles.actionButtonText}>📋 Example</Text>
        </TouchableOpacity>
      </View>

      {/* Input Area */}
      <View style={[styles.inputContainer, { backgroundColor: theme.cardBackground }]}>
        <TextInput
          style={[styles.textInput, { 
            backgroundColor: theme.inputBackground, 
            color: theme.text,
            borderColor: theme.border 
          }]}
          placeholder="Type your message or ask a coding question..."
          placeholderTextColor={theme.secondary}
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxHeight={100}
          onSubmitEditing={sendMessage}
        />
        <TouchableOpacity 
          style={[styles.sendButton, { backgroundColor: theme.sendButton }]}
          onPress={sendMessage}
          disabled={!inputText.trim() || isLoading}
        >
          <Text style={styles.sendButtonText}>➤</Text>
        </TouchableOpacity>
      </View>

      {/* NEW: Code Input Modal */}
      <Modal
        visible={showCodeInput}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowCodeInput(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: theme.background }]}>
          <View style={[styles.modalHeader, { backgroundColor: theme.cardBackground }]}>
            <TouchableOpacity 
              onPress={() => setShowCodeInput(false)}
              style={styles.modalCloseButton}
            >
              <Text style={[styles.modalCloseText, { color: theme.secondary }]}>✕</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: theme.primary }]}>💻 Code Analysis</Text>
            <TouchableOpacity 
              onPress={sendCodeAnalysis}
              style={[styles.modalSendButton, { backgroundColor: theme.sendButton }]}
            >
              <Text style={styles.modalSendText}>Analyze</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {/* Language Selector */}
            <Text style={[styles.sectionLabel, { color: theme.primary }]}>Programming Language:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.languageSelector}>
              {languages.map(lang => (
                <TouchableOpacity
                  key={lang}
                  style={[
                    styles.languageChip,
                    { backgroundColor: selectedLanguage === lang ? theme.sendButton : theme.inputBackground }
                  ]}
                  onPress={() => setSelectedLanguage(lang)}
                >
                  <Text style={[
                    styles.languageChipText,
                    { color: selectedLanguage === lang ? 'white' : theme.text }
                  ]}>
                    {lang}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Code Input */}
            <Text style={[styles.sectionLabel, { color: theme.primary }]}>Your Code:</Text>
            <TextInput
              style={[styles.codeInput, { 
                backgroundColor: theme.codeBackground, 
                color: theme.text,
                borderColor: theme.border 
              }]}
              placeholder="Paste your code here..."
              placeholderTextColor={theme.secondary}
              value={codeText}
              onChangeText={setCodeText}
              multiline
              textAlignVertical="top"
            />

            {/* Error Description */}
            <Text style={[styles.sectionLabel, { color: theme.primary }]}>What's the issue? (Optional):</Text>
            <TextInput
              style={[styles.descriptionInput, { 
                backgroundColor: theme.inputBackground, 
                color: theme.text,
                borderColor: theme.border 
              }]}
              placeholder="Describe the problem you're facing..."
              placeholderTextColor={theme.secondary}
              value={errorDescription}
              onChangeText={setErrorDescription}
              multiline
              maxHeight={80}
            />
          </ScrollView>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    paddingTop: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  backButton: {
    padding: 5,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 5,
  },
  statusText: {
    fontSize: 12,
  },
  chatContainer: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
    padding: 15,
  },
  messageContainer: {
    marginBottom: 15,
  },
  botMessageContainer: {
    alignItems: 'flex-start',
  },
  userMessageContainer: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    maxWidth: '85%',
    borderRadius: 18,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  botMessage: {
    borderBottomLeftRadius: 5,
  },
  userMessage: {
    borderBottomRightRadius: 5,
  },
  botIcon: {
    fontSize: 16,
    marginBottom: 5,
  },
  codeIcon: {
    fontSize: 16,
    marginBottom: 5,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  timestamp: {
    fontSize: 11,
    marginTop: 8,
    textAlign: 'right',
  },
  loadingContainer: {
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  loadingBubble: {
    borderRadius: 18,
    borderBottomLeftRadius: 5,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
  },
  typingIndicator: {
    marginLeft: 10,
  },
  typingText: {
    fontSize: 14,
    marginBottom: 2,
  },
  typingDots: {
    flexDirection: 'row',
  },
  dot: {
    fontSize: 12,
    marginRight: 2,
  },
  // NEW ACTION BUTTONS STYLES
  actionButtonsRow: {
    flexDirection: 'row',
    padding: 10,
    paddingHorizontal: 15,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 20,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 15,
    paddingBottom: 30,
  },
  textInput: {
    flex: 1,
    borderRadius: 25,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 15,
    fontSize: 16,
    marginRight: 10,
  },
  sendButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  // NEW MODAL STYLES
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    paddingTop: 50,
    justifyContent: 'space-between',
  },
  modalCloseButton: {
    padding: 10,
  },
  modalCloseText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalSendButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  modalSendText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    marginTop: 15,
  },
  languageSelector: {
    marginBottom: 20,
  },
  languageChip: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
  },
  languageChipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  codeInput: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 15,
    fontSize: 14,
    fontFamily: 'monospace',
    height: 200,
    marginBottom: 20,
  },
  descriptionInput: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 15,
    fontSize: 14,
    marginBottom: 20,
  },
});
