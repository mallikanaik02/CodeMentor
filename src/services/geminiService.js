const GEMINI_API_KEY = 'AIzaSyB6F-NHIs1AUfqDhbBRMfGAPPp77E62GIM';

export const explainError = async (errorMessage, language = 'JavaScript') => {
  try {
    const prompt = `You are a friendly coding tutor for absolute beginners. 
    
A beginner programmer got this ${language} error: "${errorMessage}"

Please explain in very simple terms:
1. What this error means (no technical jargon)
2. Why it happened
3. How to fix it step by step
4. How to avoid it in the future

Be encouraging and supportive. Remember they're just learning!`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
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

    const data = await response.json();
    console.log('API Response:', data); // Debug log

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} - ${JSON.stringify(data)}`);
    }

    const explanation = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Unable to explain this error right now.';
    
    return parseExplanation(explanation, language);
    
  } catch (error) {
    console.error('Gemini API Error:', error);
    
    // Return fallback explanation
    return {
      explanation: "I'm having trouble connecting to the AI service right now. This looks like a common coding error that many beginners encounter. Don't worry - every programmer deals with errors like this!",
      steps: [
        "Check your code for typos and missing punctuation",
        "Make sure all brackets and parentheses are properly closed",
        "Look for any misspelled keywords or variable names",
        "Try running your code again after making small fixes"
      ],
      language: language
    };
  }
};

const parseExplanation = (text, language) => {
  const lines = text.split('\n').filter(line => line.trim());
  
  let explanation = '';
  let steps = [];
  
  for (let line of lines) {
    if (line.match(/^\d+\./)) {
      steps.push(line.replace(/^\d+\.\s*/, '').trim());
    } else if (line.length > 20 && !line.includes('**')) {
      explanation += line + ' ';
    }
  }
  
  if (!explanation || steps.length === 0) {
    explanation = text.substring(0, 300) + '...';
    steps = [
      "Review the error message carefully",
      "Check for common syntax mistakes", 
      "Test your code in small parts",
      "Don't give up - you're learning!"
    ];
  }
  
  return {
    explanation: explanation.trim(),
    steps: steps.slice(0, 4),
    language: language
  };
};
