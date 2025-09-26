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
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function DetailedAnalysisScreen({ error, onNavigateBack }) {
  const [fadeAnim] = useState(new Animated.Value(0));
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [expandedSections, setExpandedSections] = useState({});

  // Simple theme without external hook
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

  useEffect(() => {
    loadDarkModePreference();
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

  const toggleSection = (sectionId) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  const getComprehensiveAnalysis = () => {
    const errorLower = error.toLowerCase();
    
    if (errorLower.includes('syntax')) {
      return {
        fundamentals: {
          title: "🏗️ Programming Fundamentals: Syntax",
          content: `CHAPTER 1: Understanding Syntax in Programming Languages

Definition:
Syntax refers to the set of rules that defines valid constructs in a programming language. Just as human languages have grammar rules, programming languages have syntax rules that must be followed exactly.

Core Concepts:

1. LEXICAL ANALYSIS
When you write code, the computer first performs lexical analysis - breaking your code into tokens (keywords, operators, identifiers, literals). Each character matters!

2. PARSING PROCESS
After tokenization, the parser checks if tokens follow the language's grammar rules. This is where syntax errors are caught.

3. ABSTRACT SYNTAX TREE (AST)
Valid syntax gets converted into an Abstract Syntax Tree - a data structure representing your code's structure.

Historical Context:
Programming languages evolved from assembly language (very low-level) to high-level languages with more natural syntax. Each language designer made different choices about syntax rules.

Why Computers Are Strict:
Unlike humans who can understand context and fill in gaps, computers need explicit, unambiguous instructions. A missing semicolon or bracket breaks the entire parsing process.`
        },
        concepts: {
          title: "🧠 Core Computer Science Concepts",
          content: `CHAPTER 2: Compiler Theory and Language Processing

FORMAL GRAMMARS:
Programming languages are defined using formal grammars - mathematical descriptions of valid syntax. These use:
• Terminals: Actual characters/words in your code
• Non-terminals: Abstract concepts like "expression" or "statement"
• Production rules: How non-terminals can be expanded

CONTEXT-FREE GRAMMARS:
Most programming languages use context-free grammars, meaning syntax rules don't depend on surrounding context. This makes parsing efficient but sometimes limits expressiveness.

PRECEDENCE AND ASSOCIATIVITY:
Rules that determine how expressions are parsed:
• Precedence: * has higher precedence than +
• Associativity: Left-to-right or right-to-left evaluation

ERROR RECOVERY:
Modern compilers don't stop at the first error - they try to recover and find more errors. This is why you sometimes see cascading error messages.

SYNTAX vs SEMANTICS:
• Syntax: "Is this valid language structure?"
• Semantics: "Does this code make logical sense?"

Example: "int x = 'hello';" might be syntactically correct but semantically wrong.`
        },
        practical: {
          title: "🛠️ Practical Problem-Solving Techniques",
          content: `CHAPTER 3: Professional Debugging Strategies

THE SCIENTIFIC METHOD FOR DEBUGGING:
1. Observe the error carefully
2. Form a hypothesis about the cause
3. Test your hypothesis with minimal changes
4. Analyze the results
5. Repeat until solved

COMMON SYNTAX ERROR PATTERNS:

BRACKET MATCHING:
• Use editor features: bracket highlighting, auto-completion
• Count manually: every { needs exactly one }
• Check nesting levels with proper indentation

PUNCTUATION RULES:
Different languages have different rules:
• JavaScript: semicolons often optional but recommended
• Python: no semicolons, indentation matters
• C++: semicolons required after most statements

PROFESSIONAL TOOLS:
• Linters: Catch errors before running code
• Formatters: Automatically fix style issues
• IDEs: Integrated development environments with smart error detection

PREVENTION STRATEGIES:
• Consistent code style
• Regular code reviews
• Incremental development (test small changes)
• Version control to track working states`
        },
        advanced: {
          title: "🚀 Advanced Topics & Next Steps",
          content: `CHAPTER 4: Beyond Basic Syntax

LANGUAGE DESIGN PRINCIPLES:

EXPRESSIVENESS vs SIMPLICITY:
Some languages prioritize powerful features (C++), others prioritize simplicity (Go). Understanding this helps you appreciate syntax choices.

SYNTAX SUGAR:
Many syntax features are "sugar" - convenient ways to write common patterns:
• Array[index] instead of Array.get(index)
• for..in loops instead of manual iteration

DOMAIN-SPECIFIC LANGUAGES (DSLs):
Languages designed for specific tasks often have unique syntax:
• SQL for databases
• HTML for web structure
• CSS for styling

FUTURE OF SYNTAX:
• Visual programming: Block-based coding
• Natural language processing: AI-assisted code generation
• Language servers: Smart, context-aware editing

METAPROGRAMMING:
Advanced concept where programs write programs. Requires deep syntax understanding.

CROSS-LANGUAGE PATTERNS:
Once you understand syntax fundamentals, learning new languages becomes easier. Core concepts translate across languages.`
        },
        exercises: {
          title: "📝 Practice Exercises & Challenges",
          content: `CHAPTER 5: Hands-On Learning Activities

BEGINNER EXERCISES:

Exercise 1: Bracket Counting
Given code snippets, manually count opening and closing brackets. Check your work with an editor.

Exercise 2: Syntax Translation
Take a simple program in one language and translate its syntax to another language (JavaScript to Python, etc.).

Exercise 3: Error Detective
Intentionally create syntax errors, then practice finding and fixing them systematically.

INTERMEDIATE CHALLENGES:

Challenge 1: Parser Implementation
Write a simple expression parser that handles basic math operations with proper precedence.

Challenge 2: Syntax Highlighter
Build a basic syntax highlighter that colors keywords, strings, and comments differently.

Challenge 3: Language Comparison
Compare the same algorithm implemented in 3 different languages. Note syntax differences and similarities.

ADVANCED PROJECTS:

Project 1: Mini Language
Design and implement a small programming language with custom syntax rules.

Project 2: Error Message Improver
Create a tool that translates cryptic compiler errors into beginner-friendly explanations.

Project 3: Code Formatter
Build a tool that automatically fixes common syntax issues in code.

DAILY PRACTICE:
• Spend 15 minutes daily reading well-formatted code
• Practice typing code without copy-paste to build muscle memory
• Join coding communities to see diverse coding styles`
        }
      };
    }

    // Type errors analysis
    if (errorLower.includes('type')) {
      return {
        fundamentals: {
          title: "🏗️ Programming Fundamentals: Type Systems",
          content: `CHAPTER 1: Understanding Type Systems

Definition:
A type system is a logical system comprising a set of rules that assigns properties called types to constructs in a program. Types help prevent errors by ensuring operations are performed on appropriate data.

STATIC vs DYNAMIC TYPING:

Static Typing (Java, C++, TypeScript):
• Types checked at compile-time
• Errors caught before program runs
• Better performance, more verbose code

Dynamic Typing (JavaScript, Python):
• Types checked at runtime
• More flexible, potential runtime errors
• Faster development, requires careful testing

TYPE CATEGORIES:

Primitive Types:
• Numbers: Integer, Float, Double
• Text: String, Character
• Logic: Boolean (true/false)
• Special: Null, Undefined

Composite Types:
• Arrays: Ordered collections
• Objects: Key-value pairs
• Functions: Executable code blocks

TYPE COERCION:
Automatic type conversion that languages perform:
• JavaScript: '2' + 3 = '23' (string concatenation)
• Python: 2 + 3.0 = 5.0 (integer promoted to float)

Understanding coercion rules prevents many type errors.`
        },
        concepts: {
          title: "🧠 Core Computer Science Concepts",
          content: `CHAPTER 2: Memory Management and Data Representation

HOW COMPUTERS STORE DATA:

Memory Layout:
Different types require different memory amounts:
• Integer: typically 4 bytes (32 bits)
• String: variable length, stored as character arrays
• Objects: complex structures with pointers to properties

Stack vs Heap:
• Stack: Fast, limited space, automatic cleanup
• Heap: Slower, large space, manual cleanup (or garbage collection)

GARBAGE COLLECTION:
Automatic memory management in languages like JavaScript and Python:
• Mark-and-sweep algorithms
• Reference counting
• Generational collection

TYPE INFERENCE:
Modern languages can deduce types automatically:
• TypeScript: let x = 5; // x is inferred as number
• C++: auto x = 5; // x is deduced as int

POLYMORPHISM:
Using one interface for different underlying types:
• Function overloading: same function name, different parameter types
• Generic programming: code that works with multiple types

VARIANCE:
How type relationships are preserved:
• Covariance: if A extends B, then List<A> extends List<B>
• Contravariance: opposite relationship
• Invariance: no relationship preserved`
        },
        practical: {
          title: "🛠️ Practical Problem-Solving Techniques",
          content: `CHAPTER 3: Debugging Type Errors Like a Pro

SYSTEMATIC DEBUGGING APPROACH:

1. IDENTIFY THE OPERATION:
What were you trying to do when the error occurred?
• Property access: obj.property
• Function call: func()
• Array access: arr[index]

2. CHECK THE ACTUAL TYPE:
Use type-checking tools:
• JavaScript: typeof, instanceof
• Python: type(), isinstance()
• Browser DevTools: console.log the problematic variable

3. TRACE THE DATA FLOW:
Follow the variable from creation to error:
• Where was it declared?
• What functions modified it?
• What API calls populated it?

COMMON TYPE ERROR PATTERNS:

Null/Undefined Access:
Most common type error in dynamic languages
Prevention: Always check before accessing properties

Async Data Issues:
API calls haven't completed yet
Solution: Proper async/await handling or loading states

Array vs Object Confusion:
Trying to use array methods on objects
Solution: Verify data structure matches expectations

STRING/NUMBER MIXING:
Mathematical operations on strings
Solution: Explicit type conversion

PROFESSIONAL DEBUGGING TOOLS:
• TypeScript: Add static typing to JavaScript
• ESLint: Catch type-related issues early
• Browser DevTools: Runtime type inspection
• Unit Tests: Verify type assumptions`
        },
        advanced: {
          title: "🚀 Advanced Topics & Next Steps",
          content: `CHAPTER 4: Advanced Type System Concepts

ALGEBRAIC DATA TYPES:
Mathematical approach to type design:

Sum Types (Union Types):
A value can be one of several types
Example: Result<Success, Error>

Product Types:
A value contains multiple types
Example: Person { name: String, age: Number }

GENERIC PROGRAMMING:
Write code that works with multiple types:
• Templates in C++
• Generics in Java/C#
• Type parameters in TypeScript

TYPE THEORY:
Mathematical foundation of type systems:
• Lambda calculus
• Curry-Howard correspondence
• Dependent types

CATEGORY THEORY:
Advanced mathematical framework that influences modern programming:
• Functors: types that can be mapped over
• Monads: composable computation patterns
• Applicatives: multi-parameter function application

PRACTICAL APPLICATIONS:
• Functional programming patterns
• Error handling strategies
• Async programming models

FUTURE DIRECTIONS:
• Gradual typing: mixing static and dynamic
• Effect systems: tracking side effects in types
• Linear types: resource usage guarantees

These concepts are used in cutting-edge languages like Rust, Haskell, and advanced TypeScript patterns.`
        },
        exercises: {
          title: "📝 Practice Exercises & Challenges",
          content: `CHAPTER 5: Hands-On Type System Mastery

BEGINNER EXERCISES:

Exercise 1: Type Detective
Create variables of different types and practice using typeof/type() to identify them.

Exercise 2: Conversion Practice
Write functions that safely convert between types (string to number, etc.) with error handling.

Exercise 3: Type Guard Functions
Write functions that check if a value is a specific type before using it.

INTERMEDIATE CHALLENGES:

Challenge 1: API Data Validator
Build a function that validates the shape and types of data from an API response.

Challenge 2: Type-Safe Event System
Create an event system where events are properly typed and listeners match event types.

Challenge 3: Generic Data Structures
Implement a Stack or Queue that works with any type while maintaining type safety.

ADVANCED PROJECTS:

Project 1: Mini Type Checker
Build a simple type checker for a subset of JavaScript expressions.

Project 2: Schema Validator
Create a library that validates object shapes against schemas with descriptive error messages.

Project 3: Code Generator
Write a tool that generates type-safe code from API specifications or database schemas.

REAL-WORLD PRACTICE:
• Contribute to TypeScript definition files
• Add type annotations to existing JavaScript projects
• Study type systems of different languages
• Participate in type theory discussions online`
        }
      };
    }

    // Generic comprehensive analysis
    return {
      fundamentals: {
        title: "🏗️ Programming Fundamentals: Error Analysis",
        content: `CHAPTER 1: The Nature of Programming Errors

Understanding errors is fundamental to becoming a skilled programmer. Every error is a learning opportunity that teaches you about how computers process and execute code.

TYPES OF ERRORS:

Compile-time Errors:
• Syntax errors: Code doesn't follow language rules
• Type errors: Mismatched data types
• Import/module errors: Missing dependencies

Runtime Errors:
• Logic errors: Code runs but produces wrong results
• Exceptions: Unexpected conditions during execution
• Resource errors: Memory, file, network issues

THE ERROR-LEARNING CYCLE:
1. Encounter error
2. Read and understand error message
3. Research the error type
4. Apply solution
5. Understand why it worked
6. Remember pattern for future

ERROR MESSAGES AS COMMUNICATION:
Error messages are the computer's way of communicating with you. Learning to read them effectively is like learning a new language.

BUILDING ERROR INTUITION:
With experience, you'll start recognizing error patterns and their common solutions. This intuition is what separates novice from experienced programmers.`
      },
      concepts: {
        title: "🧠 Core Computer Science Concepts",
        content: `CHAPTER 2: How Computers Process Code

THE COMPILATION PIPELINE:
1. Lexical Analysis: Breaking code into tokens
2. Parsing: Building syntax trees
3. Semantic Analysis: Checking meaning and types
4. Optimization: Improving performance
5. Code Generation: Creating executable code

INTERPRETATION vs COMPILATION:
• Compiled languages: Code translated to machine code before execution
• Interpreted languages: Code executed line by line
• Just-in-Time compilation: Hybrid approach

ERROR PROPAGATION:
How errors spread through a system:
• Call stack: Function calls create layers
• Exception handling: try/catch mechanisms
• Error boundaries: Containing errors in specific areas

DEBUGGING THEORY:
Scientific approach to finding and fixing bugs:
• Hypothesis formation
• Controlled experiments
• Systematic elimination
• Root cause analysis

PROGRAM CORRECTNESS:
Mathematical approach to proving programs work:
• Formal verification
• Unit testing
• Integration testing
• Property-based testing`
      },
      practical: {
        title: "🛠️ Practical Problem-Solving Techniques",
        content: `CHAPTER 3: Professional Debugging Workflow

THE PROFESSIONAL DEBUGGING PROCESS:

1. REPRODUCE THE ERROR:
• Create minimal test case
• Document exact steps
• Note environmental factors

2. GATHER INFORMATION:
• Read error messages completely
• Check logs and console output
• Examine relevant code sections

3. FORM HYPOTHESES:
• What could cause this error?
• Where is the most likely location?
• What changed recently?

4. TEST SYSTEMATICALLY:
• One change at a time
• Measure results objectively
• Document what doesn't work

5. IMPLEMENT AND VERIFY:
• Apply the fix
• Test thoroughly
• Update documentation

DEBUGGING TOOLS AND TECHNIQUES:
• Print/log debugging: Simple but effective
• Debugger: Step-through execution
• Static analysis: Automated code checking
• Code review: Fresh eyes on the problem

PREVENTION STRATEGIES:
• Code style guides
• Automated testing
• Continuous integration
• Pair programming`
      },
      advanced: {
        title: "🚀 Advanced Topics & Next Steps",
        content: `CHAPTER 4: Advanced Error Handling and System Design

ERROR HANDLING PATTERNS:

Exception Handling:
• try/catch blocks
• Custom exception types
• Error propagation strategies
• Resource cleanup (finally blocks)

Functional Error Handling:
• Result types: Success or Failure
• Option types: Some or None
• Error monads: Composable error handling

SYSTEM-LEVEL ERROR HANDLING:
• Circuit breakers: Preventing cascade failures
• Retry mechanisms: Handling transient errors
• Bulkheads: Isolating system components
• Monitoring and alerting: Proactive error detection

ERROR RECOVERY STRATEGIES:
• Graceful degradation: Reduced functionality
• Failover: Switching to backup systems
• Self-healing: Automatic error correction

DISTRIBUTED SYSTEMS ERRORS:
• Network partitions
• Consistency vs availability tradeoffs
• Consensus algorithms
• Event sourcing for error recovery

FUTURE OF ERROR HANDLING:
• AI-assisted debugging
• Predictive error prevention
• Self-repairing systems
• Formal verification tools`
      },
      exercises: {
        title: "📝 Practice Exercises & Challenges",
        content: `CHAPTER 5: Comprehensive Skill Building

FOUNDATIONAL EXERCISES:

Exercise 1: Error Message Analysis
Collect 10 different error messages and analyze their structure. What information do they provide?

Exercise 2: Debugging Journal
Keep a log of errors you encounter and how you solved them. Review patterns monthly.

Exercise 3: Code Reading
Read high-quality open source code to see how professionals handle errors.

PRACTICAL CHALLENGES:

Challenge 1: Error Handling Library
Build a library that provides consistent error handling patterns for your preferred language.

Challenge 2: Debugging Tool
Create a tool that helps visualize program execution or variable states.

Challenge 3: Error Prevention System
Design a system that automatically detects potential errors in code before execution.

RESEARCH PROJECTS:

Project 1: Error Message UX Study
Research how different programming languages design their error messages. What makes them helpful?

Project 2: Historical Error Analysis
Study famous software bugs and failures. What can we learn from them?

Project 3: AI-Assisted Debugging
Explore how machine learning can help with error detection and resolution.

COMMUNITY ENGAGEMENT:
• Help others debug problems on forums
• Contribute to open source debugging tools
• Write blog posts about interesting bugs you've solved
• Attend debugging workshops and conferences`
      }
    };
  };

  const analysisContent = getComprehensiveAnalysis();

  const renderSection = (sectionId, section) => {
    const isExpanded = expandedSections[sectionId];
    
    return (
      <View key={sectionId} style={[styles.sectionCard, { backgroundColor: theme.cardBackground }]}>
        <TouchableOpacity
          style={styles.sectionHeader}
          onPress={() => toggleSection(sectionId)}
        >
          <Text style={[styles.sectionTitle, { color: theme.primary }]}>
            {section.title}
          </Text>
          <Text style={[styles.expandIcon, { color: theme.accent }]}>
            {isExpanded ? '▲' : '▼'}
          </Text>
        </TouchableOpacity>
        
        {isExpanded && (
          <View style={styles.sectionContent}>
            <Text style={[styles.sectionText, { color: theme.text }]}>
              {section.content}
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        
        {/* Header */}
        <View style={[styles.header, { backgroundColor: theme.cardBackground }]}>
          <TouchableOpacity style={styles.backButton} onPress={onNavigateBack}>
            <Text style={[styles.backButtonText, { color: theme.accent }]}>← Back</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: theme.primary }]}>Deep Dive Analysis</Text>
        </View>

        {/* Introduction */}
        <View style={[styles.introCard, { backgroundColor: theme.cardBackground }]}>
          <Text style={[styles.introTitle, { color: theme.primary }]}>📚 Comprehensive Learning Guide</Text>
          <Text style={[styles.introText, { color: theme.text }]}>
            Welcome to your personalized programming textbook! Each section below contains in-depth explanations, 
            core computer science concepts, and practical applications. Tap any section to expand and dive deep 
            into the fundamentals that will make you a better programmer.
          </Text>
          <Text style={[styles.errorContext, { color: theme.secondary }]}>
            Analyzing: "{error}"
          </Text>
        </View>

        {/* Progress Indicator */}
        <View style={[styles.progressCard, { backgroundColor: theme.cardBackground }]}>
          <Text style={[styles.progressTitle, { color: theme.accent }]}>📖 Learning Progress</Text>
          <Text style={[styles.progressText, { color: theme.text }]}>
            Sections expanded: {Object.values(expandedSections).filter(Boolean).length} / {Object.keys(analysisContent).length}
          </Text>
        </View>

        {/* Textbook Sections */}
        {Object.entries(analysisContent).map(([sectionId, section]) =>
          renderSection(sectionId, section)
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.expandAllButton, { backgroundColor: theme.accent }]}
            onPress={() => {
              const allExpanded = Object.keys(analysisContent).reduce((acc, key) => {
                acc[key] = true;
                return acc;
              }, {});
              setExpandedSections(allExpanded);
            }}
          >
            <Text style={styles.expandAllButtonText}>📖 Expand All Sections</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.collapseAllButton, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}
            onPress={() => setExpandedSections({})}
          >
            <Text style={[styles.collapseAllButtonText, { color: theme.text }]}>📚 Collapse All</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.secondary }]}>
            🎓 Keep learning! Each section builds upon the previous ones to give you a complete understanding.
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
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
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
  introCard: {
    margin: 20,
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  introTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  introText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 15,
    textAlign: 'center',
  },
  errorContext: {
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  progressCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 10,
    padding: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#3498db',
  },
  progressTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  progressText: {
    fontSize: 12,
  },
  sectionCard: {
    marginHorizontal: 20,
    marginBottom: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  expandIcon: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  sectionContent: {
    padding: 15,
    paddingTop: 0,
  },
  sectionText: {
    fontSize: 14,
    lineHeight: 22,
  },
  actionButtons: {
    margin: 20,
  },
  expandAllButton: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  expandAllButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  collapseAllButton: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 2,
  },
  collapseAllButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
