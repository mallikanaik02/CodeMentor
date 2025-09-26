const GEMINI_API_KEY = 'AIzaSyB6F-NHIs1AUfqDhbBRMfGAPPp77E62GIM';

export const explainError = async (errorMessage, language = 'JavaScript') => {
  try {
    const prompt = `You are a friendly coding tutor for absolute beginners. 

A beginner programmer got this ${language} error: "${errorMessage}"

Explain in simple terms what went wrong and how to fix it with specific, actionable steps.`;

    // Try multiple working endpoints
    const endpoints = [
      'gemini-1.5-flash-latest',
      'gemini-1.5-flash',
      'gemini-pro'
    ];

    for (let model of endpoints) {
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [{
              parts: [{ text: prompt }]
            }]
          })
        });

        if (response.ok) {
          const data = await response.json();
          const explanation = data.candidates?.[0]?.content?.parts?.[0]?.text;
          
          if (explanation) {
            return parseExplanation(explanation, language, errorMessage);
          }
        }
      } catch (error) {
        console.log(`Model ${model} failed, trying next...`);
        continue;
      }
    }
    
    throw new Error('All models failed');
    
  } catch (error) {
    console.log('API failed, using enhanced educational fallback');
    
    // Enhanced educational fallback system
    return getEducationalFallback(errorMessage, language);
  }
};

// Enhanced Educational fallback function with detailed teaching
const getEducationalFallback = (errorMessage, language) => {
  return analyzeEducationalError(errorMessage, language);
};

const analyzeEducationalError = (errorMessage, language) => {
  const errorLower = errorMessage.toLowerCase();
  
  // SYNTAX ERRORS - Detailed Educational Analysis
  if (errorLower.includes('syntaxerror')) {
    if (errorLower.includes('unexpected token')) {
      if (errorLower.includes('}')) {
        return {
          explanation: `🔍 Understanding Syntax Errors in ${language}

This is a Syntax Error, specifically an "unexpected token '}'" error. Think of syntax like grammar rules in English - computers need code to follow exact rules to understand it.

What's happening: Your code has too many closing braces '}' or you're missing an opening brace '{' somewhere. Every opening brace must have exactly one matching closing brace.

The Concept: In programming, braces { } are used to group code together. They're like parentheses in math - they must always come in pairs and be properly nested.

Real-world analogy: It's like having too many closing parentheses in a sentence: "This is wrong))" - the computer gets confused because it doesn't know what you're closing.

Why this happens:
• You accidentally typed an extra closing brace
• You deleted an opening brace by mistake  
• You have nested functions/objects with mismatched braces
• Copy-pasting code fragments can break brace matching

Learning opportunity: This teaches you about code structure and syntax rules - fundamental concepts in all programming languages.`,
          steps: [
            "🔍 Step 1: Count your braces - Go through your code and count opening { and closing } braces. They should be equal in number.",
            "🎯 Step 2: Use your editor's help - Most code editors highlight matching braces when you click on one. Use this feature to find the problem.",
            "🧩 Step 3: Check nesting levels - Make sure each opening brace has its matching closing brace at the right indentation level.",
            "✅ Step 4: Test incrementally - After fixing, run your code to make sure the syntax error is gone.",
            "📚 Step 5: Learn the pattern - Remember this experience! Brace matching is a skill you'll use constantly in programming."
          ],
          language
        };
      } else if (errorLower.includes('(')) {
        return {
          explanation: `🔍 Understanding Parentheses Syntax Errors in ${language}

You have an "unexpected token '('" error. This means the computer found an opening parenthesis where it didn't expect one.

The Core Concept: Parentheses ( ) in programming have specific uses:
• Function calls: myFunction()
• Grouping expressions: (a + b) * c  
• Conditional statements: if (condition)

What went wrong: You likely have:
• Extra parentheses that don't belong
• Missing function name before parentheses
• Parentheses in the wrong place syntactically

Educational insight: This error teaches you about function syntax and expression grouping - core programming concepts you'll use daily.

Programming fundamentals involved:
• Function invocation - How to properly call functions
• Operator precedence - When and how to group expressions
• Syntax validation - How computers parse and understand code

Why computers are strict: Unlike humans, computers can't "figure out" what you meant. They need exact syntax to compile and run your code correctly.`,
          steps: [
            "🔍 Step 1: Identify the function - Look before the '(' to see if there's a proper function name or if it's missing.",
            "🎯 Step 2: Check function calls - Make sure every ( has a matching ) and they're used correctly: functionName(parameters)",
            "🧹 Step 3: Remove extra parentheses - Delete any ( ) that aren't needed for function calls or grouping expressions.",
            "📖 Step 4: Study function syntax - Review how functions are called in ${language}: functionName(parameter1, parameter2)",
            "🚀 Step 5: Practice proper syntax - Write a few simple function calls to reinforce the correct pattern."
          ],
          language
        };
      }
    }
  }
  
  // TYPE ERRORS - Educational Deep Dive
  if (errorLower.includes('typeerror')) {
    if (errorLower.includes('cannot read property') && errorLower.includes('undefined')) {
      return {
        explanation: `🔍 Understanding TypeError: Cannot read property of undefined

This is one of the most common errors beginners encounter! Let's break it down completely.

What "undefined" means:
• undefined is a special value in ${language} that means "this variable exists, but has no value"
• It's different from null (which means "intentionally empty")
• Variables are undefined when declared but not assigned: \`let myVar;\` (myVar is undefined)

The Core Problem: You're trying to access a property (like .length, .name, or .id) on something that is undefined. It's like trying to open a door that doesn't exist!

Real-world analogy: Imagine you have an empty box (undefined variable) and you're trying to look inside it for a specific item (.property). The box exists, but there's nothing in it to look at.

Educational Concepts This Teaches:
• Variable initialization - Always give variables a starting value
• Data types - Understanding undefined, null, objects, and primitives
• Property access - How dot notation works (.property)
• Debugging skills - How to check values before using them

Common scenarios where this happens:
• API calls that haven't returned data yet
• Accessing array elements that don't exist: \`myArray[999].name\`
• Misspelled variable names: \`user.naem\` instead of \`user.name\`
• Trying to use variables before they're defined

Programming best practices this teaches:
• Defensive coding - Always check if data exists before using it
• Error prevention - Initialize variables properly
• Data validation - Verify data structure before accessing properties`,
        steps: [
          "🔍 Step 1: Find the undefined variable - Use console.log() to check what's actually undefined: console.log(myVariable)",
          "🎯 Step 2: Initialize properly - Give your variable a starting value: let user = {} or let items = []",
          "🛡️ Step 3: Add safety checks - Use if statements: if (user && user.name) { /* safe to use user.name */ }",
          "📖 Step 4: Learn the pattern - Practice this safety check pattern: variable && variable.property",
          "🚀 Step 5: Use modern techniques - Learn optional chaining (?.) if your language supports it: user?.name",
          "🧠 Step 6: Understand the flow - Trace through your code to see when and why the variable becomes undefined"
        ],
        language
      };
    }
  }
  
  // REFERENCE ERRORS - Educational Analysis
  if (errorLower.includes('referenceerror')) {
    const varMatch = errorMessage.match(/(\w+)\s+is not defined/i);
    const varName = varMatch ? varMatch[1] : 'variable';
    
    if (errorLower.includes('is not defined')) {
      return {
        explanation: `🔍 Understanding ReferenceError: ${varName} is not defined

This error means you're trying to use '${varName}' but the computer has never heard of it! It's like calling someone's name in an empty room.

What "not defined" means:
• The variable '${varName}' was never declared with let, const, var, or function
• It might be a typo in the variable name
• It might be out of scope (declared inside another function)
• You might be using it before it's declared

Fundamental Programming Concepts:
• Variable Declaration - You must declare variables before using them
• Scope - Where variables can be accessed in your code
• Hoisting - How ${language} handles variable declarations
• Case Sensitivity - myVariable and MyVariable are different

Educational Deep Dive on Scope:
Scope is like rooms in a house. Variables declared in one room (function) can't be seen from another room unless you pass them through the door (parameters/return values).

Common causes and learning opportunities:
• Typos teach attention to detail - Programming requires precision
• Scope teaches code organization - Where to declare variables
• Declaration order teaches program flow - Understanding how code executes line by line

Best Practices This Error Teaches:
• Always declare variables before using them
• Use meaningful, consistent variable names
• Understand your code's scope structure
• Use your editor's autocomplete to avoid typos`,
        steps: [
          "🔍 Step 1: Check the spelling - Make sure '${varName}' is spelled exactly the same everywhere you use it",
          "📝 Step 2: Declare the variable - Add let ${varName} = yourValue; or const ${varName} = yourValue; before using it",
          "🎯 Step 3: Check the scope - Make sure '${varName}' is declared in the same scope (function/block) where you're using it",
          "📖 Step 4: Understand declaration types - Learn when to use let, const, and var in ${language}",
          "🔍 Step 5: Use debugging tools - Check your browser's console or debugger to see what variables exist",
          "🧠 Step 6: Learn scope rules - Study how ${language} handles variable scope and accessibility"
        ],
        language
      };
    }
  }
  
  // GENERIC ERROR FALLBACK - Educational
  return {
    explanation: `🔍 Understanding ${language} Errors - A Learning Opportunity

Every error is a chance to learn something new! This ${language} error is telling you something important about your code.

What Errors Actually Are:
• Communication tools - The computer is trying to help you
• Learning opportunities - Each error teaches you something new
• Quality assurance - Errors prevent bad code from running
• Debugging practice - Essential skill for all programmers

The Mindset Shift:
Instead of being frustrated by errors, think of them as:
• Your coding teacher pointing out areas to improve
• Opportunities to understand the language better
• Steps toward becoming a better programmer

Universal Debugging Approach:
1. Read carefully - Error messages contain specific clues
2. Identify the type - Syntax, logic, runtime, etc.
3. Locate the problem - Line numbers and stack traces help
4. Test your fix - Make small changes and test frequently
5. Learn the pattern - Remember this for future reference

Educational Value:
This process teaches you:
• Problem-solving skills - Breaking down complex issues
• Attention to detail - Precision in coding
• Systematic thinking - Methodical approach to debugging
• Persistence - Not giving up when things get difficult`,
    steps: [
      "📖 Step 1: Read the error message completely - Don't just scan it, read every word carefully",
      "📍 Step 2: Find the line number - Most errors tell you exactly where the problem is",
      "🔍 Step 3: Check common issues - Typos, missing punctuation, incorrect syntax for ${language}",
      "🧪 Step 4: Test small changes - Make one change at a time and test the result",
      "📚 Step 5: Research the error type - Look up similar errors to learn more",
      "💪 Step 6: Build your debugging skills - Each error you solve makes you stronger!"
    ],
    language
  };
};

const parseExplanation = (text, language, errorMessage) => {
  // Try to extract meaningful steps from AI response
  const lines = text.split('\n').filter(line => line.trim());
  let explanation = '';
  let steps = [];
  
  // Find explanation (usually first few paragraphs)
  const explanationLines = lines.slice(0, Math.min(lines.length, 10));
  explanation = explanationLines.join(' ').substring(0, 800) + (explanationLines.join(' ').length > 800 ? '...' : '');
  
  // Extract steps (look for numbered lists, bullets, etc.)
  for (let line of lines) {
    if (line.includes('•') || line.includes('-') || line.match(/^\d+\./)) {
      steps.push(line.replace(/^[•\-\d\.\s]+/, '').trim());
    }
  }
  
  // Enhanced fallback if parsing fails
  if (!explanation || explanation.length < 100) {
    return getEducationalFallback(errorMessage, language);
  }
  
  if (steps.length === 0) {
    steps = [
      "🔍 Analyze the error message - Read it carefully to understand what went wrong",
      "📝 Check your syntax - Look for missing punctuation, brackets, or typos",
      "🧪 Test incrementally - Make small changes and test each one",
      "📚 Learn from this experience - Understanding this error will help you avoid it in the future"
    ];
  }
  
  return {
    explanation,
    steps: steps.slice(0, 6), // Limit to 6 steps for readability
    language
  };
};
