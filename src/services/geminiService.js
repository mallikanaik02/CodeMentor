const GEMINI_API_KEY = 'AIzaSyB6F-NHIs1AUfqDhbBRMfGAPPp77E62GIM';

export const explainError = async (errorMessage, language = 'JavaScript') => {
  try {
    const prompt = `You are a friendly coding tutor for absolute beginners. 

A beginner programmer got this ${language} error: "${errorMessage}"

Explain in simple terms what went wrong and how to fix it.`;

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
            return parseExplanation(explanation, language);
          }
        }
      } catch (error) {
        console.log(`Model ${model} failed, trying next...`);
        continue;
      }
    }
    
    throw new Error('All models failed');
    
  } catch (error) {
    console.log('API failed, using smart fallback');
    
    // Your smart fallback from before
    return getSmartFallback(errorMessage, language);
  }
};

// Smart fallback function
const getSmartFallback = (errorMessage, language) => {
  const errorText = errorMessage.toLowerCase();
  
  if (errorText.includes('syntax')) {
    return {
      explanation: `This is a syntax error in ${language}! Your code structure isn't quite right - like having a sentence with missing punctuation.`,
      steps: [
        "Check for missing semicolons (;) at the end of lines",
        "Look for unmatched brackets { } or parentheses ( )",
        "Make sure all quotes are properly closed",
        "Verify keyword spelling like 'function', 'if', 'for'"
      ],
      language
    };
  }
  
  return {
    explanation: `This ${language} error indicates something unexpected in your code. Every programmer faces these - they're learning opportunities!`,
    steps: [
      "Read the error message carefully for clues",
      "Check the line number mentioned in the error",
      "Look for typos and missing punctuation",
      "Try running smaller code sections to isolate the issue"
    ],
    language
  };
};

const parseExplanation = (text, language) => {
  return {
    explanation: text.substring(0, 300),
    steps: [
      "Check the specific error details",
      "Look for syntax issues in your code",
      "Test your code step by step",
      "Don't give up - you're learning!"
    ],
    language
  };
};
