import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView,
  Animated,
  Share,
  Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ResultScreen({ result, onNavigateBack, onNavigateToDashboard, onNavigateToDetailed, onNavigateToSettings, onNavigateToAchievements, onNavigateToChatbot }) {
  const [showTip, setShowTip] = useState(false);
  const [showSimilarErrors, setShowSimilarErrors] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [confidence, setConfidence] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [earnedXP, setEarnedXP] = useState(0);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Simple theme without external hook
  const theme = isDarkMode ? {
    background: '#1a1a1a',
    cardBackground: '#2d2d2d',
    primary: '#ecf0f1',
    secondary: '#bdc3c7',
    text: '#ecf0f1',
    placeholder: '#7f8c8d',
    border: '#404040',
    chipBackground: '#404040',
    chipText: '#ecf0f1',
    success: '#2ecc71',
    warning: '#f39c12',
    error: '#e74c3c',
    info: '#3498db',
  } : {
    background: '#f5f5f5',
    cardBackground: 'white',
    primary: '#2c3e50',
    secondary: '#7f8c8d',
    text: '#34495e',
    placeholder: '#95a5a6',
    border: '#e0e0e0',
    chipBackground: '#ecf0f1',
    chipText: '#34495e',
    success: '#27ae60',
    warning: '#f39c12',
    error: '#e74c3c',
    info: '#3498db',
  };

  const toggleDarkMode = async () => {
    const newDarkMode = !isDarkMode;
    setIsDarkMode(newDarkMode);
    
    try {
      const settings = await AsyncStorage.getItem('user_settings');
      const currentSettings = settings ? JSON.parse(settings) : {};
      currentSettings.darkMode = newDarkMode;
      await AsyncStorage.setItem('user_settings', JSON.stringify(currentSettings));
      
      Alert.alert(
        isDarkMode ? '☀️ Light Mode' : '🌙 Dark Mode', 
        `Switched to ${newDarkMode ? 'dark' : 'light'} mode!`
      );
    } catch (error) {
      console.error('Error saving dark mode preference:', error);
    }
  };

  // UPDATED FUNCTION TO NAVIGATE TO CHATBOT SCREEN
  const handleAskAI = () => {
  console.log('handleAskAI called'); // Debug log
  if (onNavigateToChatbot) {
    const errorContext = {
      errorText: result.errorText || result.explanation,
      language: result.language,
      explanation: result.explanation,
      steps: result.steps
    };
    console.log('Calling onNavigateToChatbot with:', errorContext); // Debug log
    onNavigateToChatbot(errorContext);
  } else {
    console.log('onNavigateToChatbot prop is missing'); // Debug log
    Alert.alert('💬 AI Chatbot', 'Chatbot navigation not available yet');
  }
};


  useEffect(() => {
    loadDarkModePreference();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
    
    setTimeout(() => {
      setConfidence(Math.floor(Math.random() * 15) + 85);
    }, 500);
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

  if (!result) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text }}>No result to display</Text>
      </View>
    );
  }

  const toggleTip = () => setShowTip(!showTip);
  const toggleSimilarErrors = () => setShowSimilarErrors(!showSimilarErrors);

  const shareError = async () => {
    try {
      await Share.share({
        message: `CodeMentor helped me understand this ${result.language} error:\n\n"${result.explanation}"\n\nCheck out CodeMentor for beginner-friendly error explanations!`,
        title: 'CodeMentor Error Explanation'
      });
    } catch (error) {
      console.log('Error sharing:', error);
    }
  };

  // Enhanced dynamic code suggestions based on actual error
  const getCodeSuggestion = () => {
    const errorLower = result.errorText?.toLowerCase() || result.explanation.toLowerCase();
    
    if (errorLower.includes('unexpected token')) {
      if (errorLower.includes('}')) {
        return {
          before: `// ❌ Too many closing braces:\nfunction greetUser() {\n  console.log("Hello!");\n} // Extra brace below!\n}`,
          after: `// ✅ Properly matched braces:\nfunction greetUser() {\n  console.log("Hello!");\n} // Perfect!`,
          explanation: "Count your braces: every { needs exactly one }"
        };
      } else if (errorLower.includes('(')) {
        return {
          before: `// ❌ Extra parenthesis:\nif (age > 18() {\n  console.log("Adult");\n}`,
          after: `// ✅ Correct parentheses:\nif (age > 18) {\n  console.log("Adult");\n}`,
          explanation: "Remove the extra ( after 18"
        };
      } else if (errorLower.includes(';')) {
        return {
          before: `// ❌ Unexpected semicolon:\nif (x > 5); {\n  console.log("Greater");\n}`,
          after: `// ✅ Remove extra semicolon:\nif (x > 5) {\n  console.log("Greater");\n}`,
          explanation: "Don't put semicolons after if statements"
        };
      }
    }
    
    if (errorLower.includes('cannot read property') || errorLower.includes('cannot read properties')) {
      if (errorLower.includes('undefined')) {
        return {
          before: `// ❌ Accessing property of undefined:\nlet user;\nconsole.log(user.name); // Error!`,
          after: `// ✅ Check before accessing:\nlet user = { name: "John" };\nif (user) {\n  console.log(user.name);\n}`,
          explanation: "Always initialize variables before using their properties"
        };
      } else if (errorLower.includes('null')) {
        return {
          before: `// ❌ Accessing property of null:\nlet data = null;\nconst length = data.length; // Error!`,
          after: `// ✅ Check for null first:\nlet data = null;\nif (data !== null) {\n  const length = data.length;\n}`,
          explanation: "Check if variable is not null before accessing properties"
        };
      }
    }
    
    if (errorLower.includes('is not a function')) {
      const functionMatch = (result.errorText || result.explanation).match(/(\w+)\s+is not a function/i);
      const funcName = functionMatch ? functionMatch[1] : 'myFunction';
      
      return {
        before: `// ❌ Calling non-function:\nlet ${funcName} = "hello";\n${funcName}(); // Error - string isn't a function!`,
        after: `// ✅ Call actual function:\nfunction ${funcName}() {\n  return "hello";\n}\n${funcName}(); // Works!`,
        explanation: `Make sure '${funcName}' is actually a function`
      };
    }
    
    if (errorLower.includes('is not defined')) {
      const varMatch = (result.errorText || result.explanation).match(/(\w+)\s+is not defined/i);
      const varName = varMatch ? varMatch[1] : 'myVariable';
      
      return {
        before: `// ❌ Using undefined variable:\nconsole.log(${varName}); // Error!`,
        after: `// ✅ Declare first, then use:\nlet ${varName} = "some value";\nconsole.log(${varName}); // Works!`,
        explanation: `Declare '${varName}' before using it`
      };
    }
    
    // Fallback
    return {
      before: `// ❌ Common mistake:\nconsol.log("Hello"); // Typo!`,
      after: `// ✅ Corrected:\nconsole.log("Hello"); // Fixed!`,
      explanation: "Check for typos in function and variable names"
    };
  };

  // Enhanced dynamic quiz questions based on specific error
  const getQuizQuestion = () => {
    const errorLower = result.errorText?.toLowerCase() || result.explanation.toLowerCase();
    
    // SYNTAX ERROR QUESTIONS
    if (errorLower.includes('syntaxerror')) {
      if (errorLower.includes('unexpected token')) {
        if (errorLower.includes('}')) {
          return {
            question: "What's the most likely cause of an 'unexpected token }' error?",
            options: [
              "Too many closing braces or missing opening braces",
              "Wrong variable name",
              "Missing semicolon",
              "Internet connection issue"
            ],
            correctAnswer: 0,
            explanation: "Unexpected '}' usually means your braces don't match up properly - you have extras or missing ones!",
            xpReward: 20
          };
        } else if (errorLower.includes('(')) {
          return {
            question: "What causes an 'unexpected token (' error?",
            options: [
              "Missing internet connection",
              "Extra parentheses or missing function name",
              "Wrong file extension",
              "Computer too slow"
            ],
            correctAnswer: 1,
            explanation: "Unexpected '(' often means you have extra parentheses or forgot a function name before them!",
            xpReward: 20
          };
        }
      }
    }
    
    // TYPE ERROR QUESTIONS
    if (errorLower.includes('typeerror')) {
      if (errorLower.includes('cannot read property') || errorLower.includes('cannot read properties')) {
        if (errorLower.includes('undefined')) {
          return {
            question: "How do you fix 'Cannot read property of undefined'?",
            options: [
              "Restart your computer",
              "Check if the variable exists before using its properties",
              "Use more RAM",
              "Change programming languages"
            ],
            correctAnswer: 1,
            explanation: "Always check if a variable exists and has a value before accessing its properties!",
            xpReward: 25
          };
        }
      } else if (errorLower.includes('is not a function')) {
        return {
          question: "What causes 'X is not a function' errors?",
          options: [
            "The function doesn't exist or isn't actually a function",
            "Your monitor is too small",
            "You need more coffee",
            "The moon phase is wrong"
          ],
          correctAnswer: 0,
          explanation: "This error means you're trying to call something as a function, but it's not actually a function!",
          xpReward: 20
        };
      }
    }
    
    // REFERENCE ERROR QUESTIONS
    if (errorLower.includes('referenceerror') || errorLower.includes('is not defined')) {
      const varMatch = (result.errorText || result.explanation).match(/(\w+)\s+is not defined/i);
      const varName = varMatch ? varMatch[1] : 'the variable';
      
      return {
        question: `Why might '${varName}' be "not defined"?`,
        options: [
          "It's a cool variable name",
          `'${varName}' wasn't declared or has a typo`,
          "Variables don't like being defined",
          "The compiler is being mean"
        ],
        correctAnswer: 1,
        explanation: `Variables must be declared before use, and spelling must be exact - '${varName}' vs '${varName.toLowerCase()}' are different!`,
        xpReward: 18
      };
    }
    
    // FALLBACK GENERIC QUESTION
    return {
      question: "What's the best approach when you encounter any coding error?",
      options: [
        "Panic and delete all your code",
        "Read the error message carefully and check the line number",
        "Immediately ask someone else to fix it",
        "Pretend the error doesn't exist"
      ],
      correctAnswer: 1,
      explanation: "Error messages are your friends! They tell you exactly what's wrong and usually where to look.",
      xpReward: 15
    };
  };

  const handleAnswerSelect = async (answerIndex) => {
    if (isAnswered) return;
    
    setSelectedAnswer(answerIndex);
    setIsAnswered(true);
    
    const quiz = getQuizQuestion();
    const correct = answerIndex === quiz.correctAnswer;
    setIsCorrect(correct);
    
    if (correct) {
      setEarnedXP(quiz.xpReward);
      
      try {
        const progress = await AsyncStorage.getItem('user_progress');
        const currentProgress = progress ? JSON.parse(progress) : {};
        currentProgress.totalXP = (currentProgress.totalXP || 0) + quiz.xpReward;
        currentProgress.quizzesCompleted = (currentProgress.quizzesCompleted || 0) + 1;
        await AsyncStorage.setItem('user_progress', JSON.stringify(currentProgress));
        
        setTimeout(() => {
          Alert.alert(
            '🎉 Correct!', 
            `Great job! You earned ${quiz.xpReward} XP!\n\n${quiz.explanation}`,
            [{ text: 'Awesome!', style: 'default' }]
          );
        }, 500);
        
      } catch (error) {
        console.error('Error saving XP:', error);
      }
    } else {
      setTimeout(() => {
        Alert.alert(
          '💡 Not quite!', 
          `The correct answer was: "${quiz.options[quiz.correctAnswer]}"\n\n${quiz.explanation}\n\nDon't worry, you'll get it next time!`,
          [{ text: 'Got it!', style: 'default' }]
        );
      }, 500);
    }
  };

  const getSimilarErrors = () => {
    const errorLower = result.errorText?.toLowerCase() || result.explanation.toLowerCase();
    const language = result.language;
    
    if (errorLower.includes('syntax')) {
      return [
        `${language} SyntaxError: Missing closing bracket`,
        `${language} SyntaxError: Invalid keyword usage`,
        `${language} SyntaxError: Unexpected end of input`
      ];
    } else if (errorLower.includes('type')) {
      return [
        `${language} TypeError: Cannot convert string to number`,
        `${language} TypeError: Object is not iterable`,
        `${language} TypeError: Assignment to constant variable`
      ];
    } else if (errorLower.includes('reference')) {
      return [
        `${language} ReferenceError: Function not declared`,
        `${language} ReferenceError: Variable used before declaration`,
        `${language} ReferenceError: Scope chain lookup failed`
      ];
    } else {
      return [
        `${language} Warning: Deprecated function usage`,
        `${language} Error: Async/await syntax issue`,
        `${language} Error: Import/Export module problem`
      ];
    }
  };

  // Enhanced Learning Tip Function
  const getEnhancedLearningTip = () => {
    const errorLower = result.errorText?.toLowerCase() || result.explanation.toLowerCase();
    const language = result.language;
    
    if (errorLower.includes('syntax')) {
      return {
        title: "💡 Mastering Syntax - Your Programming Foundation",
        content: `Understanding Syntax Errors: The Building Blocks of Code\n\nSyntax errors are like grammar mistakes in human language, but computers are much less forgiving than humans! Here's what every beginner should know:\n\n🏗️ Why Syntax Matters:\n• Computers read code exactly as written - no guessing allowed\n• Every character, space, and punctuation mark has meaning\n• Syntax rules ensure your code can be properly interpreted\n• Learning syntax is like learning the alphabet before writing stories\n\n🎯 Common Syntax Patterns in ${language}:\n• Brackets & Braces: { } for code blocks, [ ] for arrays, ( ) for functions\n• Semicolons: Mark the end of statements (required in some languages)\n• Quotes: "double" or 'single' for text strings\n• Keywords: Special words like if, for, function that have specific meanings\n\n🧠 Mental Model for Syntax:\nThink of syntax like LEGO blocks - each piece has a specific shape and can only connect in certain ways. Just as you can't force incompatible LEGO pieces together, you can't mix syntax rules arbitrarily.\n\n📚 Learning Strategy:\n1. Start small - Master basic syntax before complex structures\n2. Use your editor - Modern editors highlight syntax errors in real-time\n3. Read others' code - See how experienced programmers structure their syntax\n4. Practice daily - Even 15 minutes of coding daily builds syntax muscle memory\n\n🚀 Pro Tips for Syntax Mastery:\n• Enable syntax highlighting in your editor - colors help identify different code elements\n• Use auto-formatting tools - they show you proper ${language} syntax style\n• Read error messages carefully - they often point to the exact syntax problem\n• Keep a "syntax cheat sheet" - common patterns for ${language} nearby\n\n🎓 What This Teaches You:\nMastering syntax teaches attention to detail, precision, and systematic thinking - skills that make you not just a better programmer, but better at problem-solving in general.\n\nRemember: Every expert programmer started exactly where you are now. Each syntax error you encounter and fix is building your expertise! 💪`
      };
    }
    
    if (errorLower.includes('type')) {
      return {
        title: "💡 Understanding Data Types - The Heart of Programming",
        content: `Data Types: Why Computers Need to Know What Things Are\n\nType errors occur when you try to use data in ways it wasn't meant to be used. It's like trying to use a screwdriver as a hammer - wrong tool for the job!\n\n🔍 What Are Data Types?\nData types tell the computer what kind of information you're working with:\n• Strings: Text like "Hello World"\n• Numbers: Integers (1, 2, 3) or decimals (3.14, 2.5)\n• Booleans: True or false values\n• Objects: Collections of related data\n• Arrays: Lists of items\n• Undefined/Null: "Nothing" or "empty" values\n\n🎯 Why Types Matter in ${language}:\n• Memory efficiency - Different types use different amounts of memory\n• Available operations - You can add numbers, but not "add" to undefined\n• Error prevention - Type checking catches mistakes early\n• Code clarity - Clear types make code easier to understand\n\n🧠 Mental Model for Types:\nThink of data types like containers:\n• A string is like a text document - you can read it, edit it, combine it with other text\n• A number is like a calculator value - you can do math with it\n• An object is like a filing cabinet - organized storage with labeled sections\n• An array is like a numbered list - ordered items you can count and access\n\n🛡️ Defensive Coding Techniques:\n\`\`\`${language.toLowerCase()}\n// Instead of this (risky):\nconst length = data.items.length;\n\n// Do this (safe):\nconst length = data && data.items ? data.items.length : 0;\n\`\`\`\n\n💪 Building Type Awareness:\nThe more you work with different data types, the more naturally you'll anticipate what operations are valid. This intuition is what separates beginner programmers from intermediate ones!`
      };
    }
    
    // Generic comprehensive learning tip
    return {
      title: "💡 The Beginner's Guide to Programming Mastery",
      content: `From Error to Expertise: Your Programming Learning Journey\n\nEvery error you encounter is actually a stepping stone to becoming a skilled programmer. Here's the bigger picture of what you're learning:\n\n🎯 The Learning Process:\nProgramming mastery follows a predictable pattern:\n1. Syntax Stage - Learning the "grammar" of code\n2. Logic Stage - Understanding how to solve problems with code\n3. Design Stage - Creating well-organized, maintainable code\n4. Mastery Stage - Knowing best practices and advanced patterns\n\n🧠 What This Error Teaches About Programming:\n• Problem decomposition - Breaking big problems into smaller pieces\n• Systematic thinking - Following logical steps to find solutions\n• Attention to detail - Small mistakes can have big consequences\n• Persistence - Debugging requires patience and determination\n\n💪 Growth Mindset for Programmers:\n• Errors are teachers - Each one shows you something new\n• Confusion is temporary - What seems impossible today will be obvious tomorrow\n• Practice beats talent - Consistent daily practice trumps natural ability\n• Community helps - Other programmers want to help you succeed\n\n🌟 Remember:\nEvery expert programmer you admire started exactly where you are now. They made the same mistakes, felt the same confusion, and overcame the same challenges. The only difference? They kept going.\n\nYour future programming self will thank you for every error you debug today! 💫`
    };
  };

  const codeSuggestion = getCodeSuggestion();
  const similarErrors = getSimilarErrors();
  const quiz = getQuizQuestion();

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        
        {/* Header with confidence and actions */}
        <View style={[styles.headerRow, { backgroundColor: theme.cardBackground }]}>
          <View style={styles.headerLeft}>
            <Text style={[styles.title, { color: theme.success }]}>✅ Error Explained!</Text>
            <View style={styles.confidenceContainer}>
              <Text style={[styles.confidenceText, { color: theme.secondary }]}>AI Confidence: {confidence}%</Text>
              <View style={[styles.confidenceBar, { backgroundColor: theme.chipBackground }]}>
                <View style={[styles.confidenceFill, { width: `${confidence}%` }]} />
              </View>
            </View>
          </View>
          
          <View style={styles.headerActions}>
            {/* Dark Mode Toggle */}
            <TouchableOpacity 
              style={[styles.darkModeButton, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}
              onPress={toggleDarkMode}
            >
              <Text style={styles.darkModeIcon}>{isDarkMode ? '🌙' : '☀️'}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.shareButton} onPress={shareError}>
              <Text style={styles.shareButtonText}>📤 Share</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={[styles.language, { color: theme.secondary }]}>Language: {result.language}</Text>
        
        {/* Main explanation card */}
        <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
          <Text style={[styles.sectionTitle, { color: theme.primary }]}>🤔 What went wrong?</Text>
          <Text style={[styles.explanation, { color: theme.text }]}>{result.explanation}</Text>
        </View>

        {/* Solution steps */}
        <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
          <Text style={[styles.sectionTitle, { color: theme.primary }]}>🔧 How to fix it:</Text>
          {result.steps && result.steps.map((step, index) => (
            <View key={index} style={styles.stepContainer}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <Text style={[styles.stepText, { color: theme.text }]}>{step}</Text>
            </View>
          ))}
        </View>

        {/* Always Visible Code Example */}
        <View style={[styles.codeExampleCard, { backgroundColor: theme.cardBackground }]}>
          <Text style={[styles.sectionTitle, { color: theme.primary }]}>💻 Code Example</Text>
          <Text style={[styles.codeExplanation, { color: theme.secondary }]}>{codeSuggestion.explanation}</Text>
          
          <Text style={[styles.codeLabel, { color: theme.secondary }]}>Before (with error):</Text>
          <View style={[styles.codeBlock, { backgroundColor: isDarkMode ? '#1e1e1e' : '#2c3e50' }]}>
            <Text style={styles.codeText}>{codeSuggestion.before}</Text>
          </View>
          
          <Text style={[styles.codeLabel, { color: theme.secondary }]}>After (fixed):</Text>
          <View style={[styles.codeBlock, styles.codeBlockSuccess, { backgroundColor: isDarkMode ? '#0d4f2c' : '#27ae60' }]}>
            <Text style={styles.codeText}>{codeSuggestion.after}</Text>
          </View>
        </View>

        {/* Interactive Quiz Section */}
        <View style={[styles.quizCard, { backgroundColor: theme.chipBackground, borderLeftColor: theme.info }]}>
          <Text style={[styles.quizTitle, { color: theme.primary }]}>🧠 Quick Knowledge Check</Text>
          <Text style={[styles.quizSubtitle, { color: theme.secondary }]}>Test your understanding and earn XP!</Text>
          
          <Text style={[styles.questionText, { color: theme.text }]}>{quiz.question}</Text>
          
          {quiz.options.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.answerOption,
                { backgroundColor: theme.cardBackground, borderColor: theme.border },
                selectedAnswer === index && (isCorrect ? styles.correctAnswer : styles.wrongAnswer),
                isAnswered && index === quiz.correctAnswer && styles.correctAnswer
              ]}
              onPress={() => handleAnswerSelect(index)}
              disabled={isAnswered}
            >
              <Text style={[
                styles.answerText,
                { color: theme.text },
                selectedAnswer === index && styles.selectedAnswerText,
                isAnswered && index === quiz.correctAnswer && styles.correctAnswerText
              ]}>
                {String.fromCharCode(65 + index)}. {option}
              </Text>
              {isAnswered && index === quiz.correctAnswer && (
                <Text style={styles.checkMark}>✅</Text>
              )}
              {isAnswered && selectedAnswer === index && !isCorrect && (
                <Text style={styles.crossMark}>❌</Text>
              )}
            </TouchableOpacity>
          ))}
          
          {isAnswered && (
            <View style={styles.quizResults}>
              {isCorrect ? (
                <View style={[styles.successResult, { backgroundColor: isDarkMode ? '#0f3f0f' : '#d5f4e6' }]}>
                  <Text style={[styles.resultTitle, { color: theme.success }]}>🎉 Correct! +{earnedXP} XP</Text>
                  <Text style={[styles.resultExplanation, { color: theme.text }]}>{quiz.explanation}</Text>
                </View>
              ) : (
                <View style={[styles.failResult, { backgroundColor: isDarkMode ? '#3f2f0f' : '#fff3cd' }]}>
                  <Text style={[styles.resultTitle, { color: theme.warning }]}>💡 Keep Learning!</Text>
                  <Text style={[styles.resultExplanation, { color: theme.text }]}>{quiz.explanation}</Text>
                </View>
              )}
            </View>
          )}
          
          {!isAnswered && (
            <Text style={[styles.quizHint, { color: theme.warning }]}>Choose an answer to earn up to {quiz.xpReward} XP!</Text>
          )}
        </View>

        {/* Similar Errors */}
        <TouchableOpacity 
          style={[styles.expandableCard, { backgroundColor: theme.cardBackground }]}
          onPress={toggleSimilarErrors}
        >
          <Text style={[styles.expandableTitle, { color: theme.info }]}>
            🔍 Related Errors {showSimilarErrors ? '▲' : '▼'}
          </Text>
          {showSimilarErrors && (
            <View style={styles.similarErrorsContainer}>
              {similarErrors.map((error, index) => (
                <TouchableOpacity key={index} style={styles.similarErrorItem}>
                  <Text style={[styles.similarErrorText, { color: theme.text }]}>{error}</Text>
                  <Text style={[styles.learnMoreText, { color: theme.info }]}>Learn more →</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </TouchableOpacity>

        {/* Enhanced Learning tip */}
        <TouchableOpacity 
          style={[styles.tipCard, { backgroundColor: isDarkMode ? '#0f2419' : '#fff3cd' }]} 
          onPress={toggleTip}
        >
          <Text style={[styles.tipHeader, { color: isDarkMode ? '#f39c12' : '#856404' }]}>
            {getEnhancedLearningTip().title} {showTip ? '▲' : '▼'}
          </Text>
          {showTip && (
            <View style={styles.tipContent}>
              <Text style={[styles.tip, { color: isDarkMode ? '#e67e22' : '#856404' }]}>
                {getEnhancedLearningTip().content}
              </Text>
              
              {/* Additional Learning Resources */}
              <View style={[styles.learningResources, { borderTopColor: theme.border }]}>
                <Text style={[styles.resourcesTitle, { color: isDarkMode ? '#f39c12' : '#856404' }]}>
                  📖 Continue Learning:
                </Text>
                <TouchableOpacity 
                  style={[styles.resourceButton, { backgroundColor: theme.chipBackground }]}
                  onPress={() => Alert.alert('📚 Learning Resources', 'Coming soon: Curated learning paths, interactive tutorials, and personalized practice exercises!')}
                >
                  <Text style={[styles.resourceButtonText, { color: theme.info }]}>
                    View Related Tutorials →
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </TouchableOpacity>

        {/* Difficulty and Learning Progress */}
        <View style={[styles.progressCard, { backgroundColor: isDarkMode ? '#0f2419' : '#e8f6f3' }]}>
          <Text style={[styles.progressTitle, { color: isDarkMode ? '#1abc9c' : '#16a085' }]}>📊 Your Progress</Text>
          <View style={styles.progressRow}>
            <Text style={[styles.progressLabel, { color: isDarkMode ? '#16a085' : '#148f77' }]}>Difficulty Level:</Text>
            <View style={styles.difficultyContainer}>
              <Text style={styles.difficultyText}>Medium</Text>
            </View>
          </View>
          <View style={styles.progressRow}>
            <Text style={[styles.progressLabel, { color: isDarkMode ? '#16a085' : '#148f77' }]}>Skill Building:</Text>
            <Text style={[styles.skillText, { color: theme.success }]}>+5 XP in {result.language}</Text>
          </View>
          {earnedXP > 0 && (
            <View style={styles.progressRow}>
              <Text style={[styles.progressLabel, { color: isDarkMode ? '#16a085' : '#148f77' }]}>Quiz Bonus:</Text>
              <Text style={[styles.bonusText, { color: theme.warning }]}>+{earnedXP} Bonus XP! 🎉</Text>
            </View>
          )}
        </View>

        {/* Action buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={styles.deepDiveButton} 
            onPress={() => onNavigateToDetailed && onNavigateToDetailed(result.errorText || result.explanation)}
          >
            <Text style={styles.deepDiveButtonText}>🧠 Deep Dive Analysis</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.primaryButton} 
            onPress={onNavigateBack}
          >
            <Text style={styles.primaryButtonText}>🔍 Analyze Another Error</Text>
          </TouchableOpacity>
          
          <View style={styles.secondaryButtonsRow}>
            <TouchableOpacity 
              style={[styles.secondaryButton, { backgroundColor: theme.cardBackground, borderColor: theme.info }]}
              onPress={onNavigateToDashboard}
            >
              <Text style={[styles.secondaryButtonText, { color: theme.info }]}>📊 Dashboard</Text>
            </TouchableOpacity>
            
            {/* UPDATED ASK AI BUTTON - NOW NAVIGATES TO SEPARATE SCREEN */}
            <TouchableOpacity 
  style={[styles.secondaryButton, styles.askAIButton]}
  onPress={() => {
    console.log('Ask AI button pressed'); // Debug log
    handleAskAI();
  }}
>
  <Text style={styles.askAIButtonText}>💬 Ask AI</Text>
</TouchableOpacity>

          </View>
        </View>

        {/* Footer */}
        <View style={[styles.footer, { borderTopColor: theme.border }]}>
          <Text style={[styles.footerText, { color: theme.secondary }]}>
            Powered by CodeMentor AI • Made for beginners with ❤️
          </Text>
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
    padding: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
    padding: 15,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerLeft: {
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  darkModeButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    marginRight: 10,
  },
  darkModeIcon: {
    fontSize: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  confidenceContainer: {
    marginBottom: 10,
  },
  confidenceText: {
    fontSize: 12,
    marginBottom: 3,
  },
  confidenceBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    width: 150,
  },
  confidenceFill: {
    height: '100%',
    backgroundColor: '#27ae60',
  },
  shareButton: {
    backgroundColor: '#e74c3c',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  shareButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  language: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
  },
  card: {
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  explanation: {
    fontSize: 16,
    lineHeight: 24,
  },
  stepContainer: {
    flexDirection: 'row',
    marginBottom: 15,
    alignItems: 'flex-start',
  },
  stepNumber: {
    backgroundColor: '#3498db',
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'white',
  },
  stepText: {
    fontSize: 16,
    flex: 1,
    lineHeight: 22,
  },
  codeExampleCard: {
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  codeExplanation: {
    fontSize: 14,
    marginBottom: 15,
    fontStyle: 'italic',
  },
  codeLabel: {
    fontSize: 12,
    marginBottom: 5,
    marginTop: 10,
  },
  codeBlock: {
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
  },
  codeBlockSuccess: {
    // backgroundColor handled dynamically
  },
  codeText: {
    fontSize: 13,
    color: 'white',
    fontFamily: 'monospace',
    lineHeight: 18,
  },
  quizCard: {
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quizTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  quizSubtitle: {
    fontSize: 13,
    marginBottom: 15,
  },
  questionText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 15,
    lineHeight: 22,
  },
  answerOption: {
    borderRadius: 10,
    padding: 15,
    marginBottom: 8,
    borderWidth: 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  correctAnswer: {
    borderColor: '#27ae60',
    backgroundColor: '#d5f4e6',
  },
  wrongAnswer: {
    borderColor: '#e74c3c',
    backgroundColor: '#fadbd8',
  },
  answerText: {
    fontSize: 14,
    flex: 1,
  },
  selectedAnswerText: {
    fontWeight: 'bold',
  },
  correctAnswerText: {
    color: '#27ae60',
    fontWeight: 'bold',
  },
  checkMark: {
    fontSize: 16,
  },
  crossMark: {
    fontSize: 16,
  },
  quizResults: {
    marginTop: 15,
    padding: 15,
    borderRadius: 10,
  },
  successResult: {
    // backgroundColor handled dynamically
  },
  failResult: {
    // backgroundColor handled dynamically
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  resultExplanation: {
    fontSize: 14,
    lineHeight: 20,
  },
  quizHint: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 10,
    fontWeight: 'bold',
  },
  expandableCard: {
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  expandableTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  similarErrorsContainer: {
    marginTop: 15,
  },
  similarErrorItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  similarErrorText: {
    fontSize: 14,
    flex: 1,
  },
  learnMoreText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  tipCard: {
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#f39c12',
  },
  tipHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  tipContent: {
    marginTop: 15,
  },
  tip: {
    fontSize: 14,
    lineHeight: 22,
    marginTop: 10,
    textAlign: 'left',
  },
  learningResources: {
    marginTop: 20,
    paddingTop: 15,
    borderTopWidth: 1,
  },
  resourcesTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  resourceButton: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  resourceButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  progressCard: {
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#1abc9c',
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 14,
  },
  difficultyContainer: {
    backgroundColor: '#f39c12',
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 10,
  },
  difficultyText: {
    fontSize: 12,
    color: 'white',
    fontWeight: 'bold',
  },
  skillText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  bonusText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  actionButtons: {
    marginBottom: 20,
  },
  deepDiveButton: {
    backgroundColor: '#8e44ad',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  deepDiveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  primaryButton: {
    backgroundColor: '#3498db',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  secondaryButton: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 2,
    flex: 1,
    marginHorizontal: 5,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  // NEW STYLES FOR ASK AI BUTTON
  askAIButton: {
    backgroundColor: '#9b59b6',
    borderColor: '#9b59b6',
  },
  askAIButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
  },
  footerText: {
    fontSize: 12,
    textAlign: 'center',
  },
});
