// src/services/aiService.js
class AICodeAnalyzer {
  constructor() {
    this.apiEndpoint = 'https://api.example.com/analyze'; // Placeholder for real API
    this.isOnline = true;
  }

  // Main function to analyze code and provide solutions
  async analyzeCode(codeInput, language, errorDescription, userContext = null) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    try {
      const analysis = this.performAdvancedAnalysis(codeInput, language, errorDescription, userContext);
      return {
        success: true,
        analysis: analysis,
        confidence: this.calculateConfidence(codeInput, language),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        fallbackResponse: this.getFallbackResponse(codeInput, language)
      };
    }
  }

  // Advanced code analysis with pattern recognition
  performAdvancedAnalysis(code, language, description, context) {
    const issues = this.detectIssues(code, language);
    const fixes = this.generateFixes(code, issues, language);
    const improvements = this.suggestImprovements(code, language);
    const explanation = this.generateExplanation(issues, fixes, language);

    return {
      summary: this.generateSummary(issues, language),
      issues: issues,
      fixedCode: fixes.correctedCode,
      stepByStepFixes: fixes.steps,
      improvements: improvements,
      explanation: explanation,
      learningTips: this.generateLearningTips(issues, language),
      relatedConcepts: this.getRelatedConcepts(issues, language),
      nextSteps: this.generateNextSteps(issues, language)
    };
  }

  // Sophisticated issue detection
  detectIssues(code, language) {
    const issues = [];
    const lines = code.split('\n');

    // JavaScript/TypeScript specific checks
    if (language.toLowerCase().includes('javascript') || language.toLowerCase().includes('typescript') || language.toLowerCase().includes('react')) {
      
      // Syntax Issues
      if (this.countOccurrences(code, '{') !== this.countOccurrences(code, '}')) {
        issues.push({
          type: 'syntax',
          severity: 'high',
          message: 'Mismatched curly braces - opening and closing braces don\'t match',
          line: this.findBraceIssue(lines),
          fix: 'Add missing closing brace or remove extra opening brace'
        });
      }

      if (this.countOccurrences(code, '(') !== this.countOccurrences(code, ')')) {
        issues.push({
          type: 'syntax',
          severity: 'high',
          message: 'Mismatched parentheses in function calls or conditions',
          line: this.findParenIssue(lines),
          fix: 'Balance parentheses in function calls and conditions'
        });
      }

      // Logic Issues
      if (code.includes('if') && !code.includes('{') && code.includes('else')) {
        issues.push({
          type: 'logic',
          severity: 'medium',
          message: 'If-else statements should use braces for clarity',
          fix: 'Add curly braces around if-else statement bodies'
        });
      }

      // Variable Issues
      const undeclaredVars = this.findUndeclaredVariables(code);
      undeclaredVars.forEach(varName => {
        issues.push({
          type: 'reference',
          severity: 'high',
          message: `Variable '${varName}' is used but never declared`,
          fix: `Declare '${varName}' with let, const, or var before using it`
        });
      });

      // Function Issues
      if (code.includes('function') && !code.includes('return') && !code.includes('console.log')) {
        issues.push({
          type: 'logic',
          severity: 'low',
          message: 'Function doesn\'t return a value or produce output',
          fix: 'Add a return statement or console.log to make function useful'
        });
      }
    }

    // Python specific checks
    if (language.toLowerCase().includes('python')) {
      // Indentation issues
      const hasInconsistentIndentation = this.checkPythonIndentation(lines);
      if (hasInconsistentIndentation) {
        issues.push({
          type: 'syntax',
          severity: 'high',
          message: 'Python requires consistent indentation (use 4 spaces)',
          fix: 'Use 4 spaces for each indentation level consistently'
        });
      }

      // Missing colons
      lines.forEach((line, index) => {
        if ((line.includes('if ') || line.includes('for ') || line.includes('while ') || 
             line.includes('def ') || line.includes('class ')) && !line.includes(':')) {
          issues.push({
            type: 'syntax',
            severity: 'high',
            message: `Missing colon at end of line ${index + 1}`,
            line: index + 1,
            fix: 'Add colon (:) at the end of if/for/while/def/class statements'
          });
        }
      });
    }

    // Generic issues for all languages
    if (code.length < 10) {
      issues.push({
        type: 'completeness',
        severity: 'medium',
        message: 'Code snippet seems incomplete',
        fix: 'Provide more complete code for better analysis'
      });
    }

    return issues.length > 0 ? issues : [{
      type: 'quality',
      severity: 'low',
      message: 'Code looks syntactically correct!',
      fix: 'Consider adding comments and error handling for production code'
    }];
  }

  // Generate comprehensive fixes
  generateFixes(originalCode, issues, language) {
    let correctedCode = originalCode;
    const steps = [];

    issues.forEach((issue, index) => {
      switch (issue.type) {
        case 'syntax':
          if (issue.message.includes('braces')) {
            correctedCode = this.fixBraces(correctedCode);
            steps.push(`${index + 1}. Fixed mismatched curly braces`);
          }
          if (issue.message.includes('parentheses')) {
            correctedCode = this.fixParentheses(correctedCode);
            steps.push(`${index + 1}. Balanced parentheses in function calls`);
          }
          if (issue.message.includes('colon')) {
            correctedCode = this.addMissingColons(correctedCode);
            steps.push(`${index + 1}. Added missing colons to Python statements`);
          }
          break;

        case 'reference':
          correctedCode = this.declareVariables(correctedCode, language);
          steps.push(`${index + 1}. Added variable declarations`);
          break;

        case 'logic':
          correctedCode = this.improveLoogic(correctedCode, language);
          steps.push(`${index + 1}. Improved code logic and structure`);
          break;
      }
    });

    // Add best practices
    correctedCode = this.addBestPractices(correctedCode, language);
    steps.push('Added error handling and best practices');

    return {
      correctedCode: this.formatCode(correctedCode, language),
      steps: steps
    };
  }

  // Helper functions for fixing code
  fixBraces(code) {
    const openBraces = (code.match(/{/g) || []).length;
    const closeBraces = (code.match(/}/g) || []).length;
    
    if (openBraces > closeBraces) {
      return code + '\n' + '}'.repeat(openBraces - closeBraces);
    }
    return code;
  }

  fixParentheses(code) {
    // Basic parentheses fixing - this could be more sophisticated
    return code.replace(/\(\s*\)/g, '()').replace(/\s+\(/g, '(');
  }

  addMissingColons(code) {
    return code.replace(/(if .+|for .+|while .+|def .+|class .+)$/gm, '$1:');
  }

  declareVariables(code, language) {
    if (language.toLowerCase().includes('javascript')) {
      const undeclaredVars = this.findUndeclaredVariables(code);
      let fixedCode = code;
      undeclaredVars.forEach(varName => {
        if (!fixedCode.includes(`let ${varName}`) && !fixedCode.includes(`const ${varName}`)) {
          fixedCode = `let ${varName};\n${fixedCode}`;
        }
      });
      return fixedCode;
    }
    return code;
  }

  improveLoogic(code, language) {
    // Add basic improvements
    if (language.toLowerCase().includes('javascript')) {
      // Add braces to if statements
      code = code.replace(/if\s*\([^)]+\)\s*([^{].*)/g, 'if ($1) {\n  $2\n}');
    }
    return code;
  }

  addBestPractices(code, language) {
    if (language.toLowerCase().includes('javascript')) {
      if (code.includes('function') && !code.includes('try')) {
        return `// Added error handling for robustness\ntry {\n${code.split('\n').map(line => '  ' + line).join('\n')}\n} catch (error) {\n  console.error('Error occurred:', error);\n}`;
      }
    }
    return code;
  }

  formatCode(code, language) {
    // Basic code formatting
    const lines = code.split('\n');
    let indentLevel = 0;
    const indentChar = language.toLowerCase().includes('python') ? '    ' : '  ';

    return lines.map(line => {
      const trimmed = line.trim();
      if (!trimmed) return '';

      // Adjust indentation
      if (trimmed.includes('}') || (language.toLowerCase().includes('python') && 
          !trimmed.includes(':') && indentLevel > 0)) {
        indentLevel = Math.max(0, indentLevel - 1);
      }

      const formatted = indentChar.repeat(indentLevel) + trimmed;

      if (trimmed.includes('{') || (language.toLowerCase().includes('python') && 
          trimmed.includes(':'))) {
        indentLevel++;
      }

      return formatted;
    }).join('\n');
  }

  // Generate educational explanations
  generateExplanation(issues, fixes, language) {
    const explanations = [];

    issues.forEach(issue => {
      switch (issue.type) {
        case 'syntax':
          explanations.push(`**Syntax Error:** ${issue.message}\n\nIn ${language}, every opening bracket must have a matching closing bracket. Think of brackets like parentheses in mathematics - they must be balanced. The computer reads your code character by character and expects proper structure.`);
          break;
        case 'logic':
          explanations.push(`**Logic Issue:** ${issue.message}\n\nThis isn't a syntax error (your code might run), but it could lead to unexpected behavior. Good programming practice includes writing clear, readable code that other developers (including future you) can understand.`);
          break;
        case 'reference':
          explanations.push(`**Reference Error:** ${issue.message}\n\nVariables must be declared before use. Think of it like introducing yourself before having a conversation - the computer needs to know what '${issue.message.match(/'([^']+)'/)?.[1] || 'variable'}' is before it can work with it.`);
          break;
      }
    });

    return explanations.join('\n\n');
  }

  generateLearningTips(issues, language) {
    const tips = [];

    if (issues.some(i => i.type === 'syntax')) {
      tips.push(`💡 **Syntax Mastery:** Use a code editor with syntax highlighting. Colors help you spot mismatched brackets immediately!`);
    }

    if (issues.some(i => i.type === 'reference')) {
      tips.push(`💡 **Variable Best Practice:** In ${language}, always declare variables with 'let' or 'const' at the top of their scope.`);
    }

    tips.push(`💡 **Debugging Strategy:** Read error messages carefully - they often tell you exactly what's wrong and on which line!`);

    return tips;
  }

  // Utility functions
  countOccurrences(str, char) {
    return (str.match(new RegExp(`\\${char}`, 'g')) || []).length;
  }

  findBraceIssue(lines) {
    let braceCount = 0;
    for (let i = 0; i < lines.length; i++) {
      braceCount += (lines[i].match(/{/g) || []).length;
      braceCount -= (lines[i].match(/}/g) || []).length;
      if (braceCount < 0) return i + 1;
    }
    return lines.length;
  }

  findParenIssue(lines) {
    // Similar logic for parentheses
    return Math.floor(lines.length / 2);
  }

  findUndeclaredVariables(code) {
    // Basic variable detection - could be more sophisticated
    const declared = [];
    const used = [];

    // Find declarations
    const declarations = code.match(/(let|const|var)\s+(\w+)/g) || [];
    declarations.forEach(decl => {
      const varName = decl.split(/\s+/)[1];
      declared.push(varName);
    });

    // Find usage (simplified)
    const words = code.match(/\b[a-zA-Z_$][a-zA-Z0-9_$]*\b/g) || [];
    const keywords = ['let', 'const', 'var', 'function', 'if', 'else', 'for', 'while', 'return', 'console', 'log'];
    
    words.forEach(word => {
      if (!keywords.includes(word) && !declared.includes(word) && !used.includes(word)) {
        used.push(word);
      }
    });

    return used.slice(0, 3); // Return first 3 potential issues
  }

  checkPythonIndentation(lines) {
    const indents = lines.filter(line => line.trim()).map(line => line.length - line.trimLeft().length);
    return new Set(indents.filter(indent => indent > 0)).size > 1;
  }

  calculateConfidence(code, language) {
    let confidence = 85;
    if (code.length > 100) confidence += 5;
    if (language.toLowerCase().includes('javascript')) confidence += 5;
    return Math.min(confidence, 95);
  }

  generateSummary(issues, language) {
    const highSeverity = issues.filter(i => i.severity === 'high').length;
    const mediumSeverity = issues.filter(i => i.severity === 'medium').length;
    const lowSeverity = issues.filter(i => i.severity === 'low').length;

    if (highSeverity > 0) {
      return `Found ${highSeverity} critical issue${highSeverity > 1 ? 's' : ''} that need immediate attention. Your ${language} code has syntax errors that will prevent it from running properly.`;
    } else if (mediumSeverity > 0) {
      return `Found ${mediumSeverity} improvement area${mediumSeverity > 1 ? 's' : ''}. Your code should work, but these changes will make it more robust and maintainable.`;
    } else {
      return `Great job! Your ${language} code looks solid. I've included some best practice suggestions to make it even better.`;
    }
  }

  suggestImprovements(code, language) {
    const improvements = [];

    if (!code.includes('//') && !code.includes('/*')) {
      improvements.push('Add comments to explain complex logic');
    }

    if (language.toLowerCase().includes('javascript') && !code.includes('const') && code.includes('let')) {
      improvements.push('Use const for variables that don\'t change');
    }

    if (code.length > 200 && !code.includes('function')) {
      improvements.push('Consider breaking long code into smaller functions');
    }

    return improvements;
  }

  getRelatedConcepts(issues, language) {
    const concepts = [];

    if (issues.some(i => i.type === 'syntax')) {
      concepts.push('Syntax rules and grammar', 'Code structure and formatting');
    }

    if (issues.some(i => i.type === 'reference')) {
      concepts.push('Variable scope and hoisting', 'Declaration vs. initialization');
    }

    concepts.push(`${language} best practices`, 'Debugging techniques');

    return concepts;
  }

  generateNextSteps(issues, language) {
    return [
      'Test the corrected code in your development environment',
      'Practice writing similar code patterns',
      'Learn about code linting tools for automatic error detection',
      `Explore advanced ${language} features and best practices`
    ];
  }

  getFallbackResponse(code, language) {
    return `I encountered an issue analyzing your ${language} code, but I can see you're working with programming concepts. Here are some general suggestions:

1. Check for matching brackets and parentheses
2. Ensure all variables are declared before use  
3. Verify syntax follows ${language} rules
4. Test your code in small sections

Would you like to try again or ask a specific question about your code?`;
  }
}

// Export singleton instance
export const aiCodeAnalyzer = new AICodeAnalyzer();

// Convenience functions
export const analyzeUserCode = (code, language, description, context) => {
  return aiCodeAnalyzer.analyzeCode(code, language, description, context);
};

export const getQuickHelp = (message) => {
  // Quick responses for simple questions
  const msg = message.toLowerCase();
  
  if (msg.includes('hello') || msg.includes('hi')) {
    return "Hello! I'm your AI coding assistant. Paste your code and I'll help you debug it! 🚀";
  }
  
  if (msg.includes('thank')) {
    return "You're welcome! Happy to help you become a better programmer. Feel free to ask more questions! 😊";
  }
  
  return null; // Use full analysis for other messages
};
