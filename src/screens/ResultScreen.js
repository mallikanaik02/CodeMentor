import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView,
  Animated
} from 'react-native';

export default function ResultScreen({ result, onNavigateBack }) {
  const [showTip, setShowTip] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  if (!result) {
    return (
      <View style={styles.container}>
        <Text>No result to display</Text>
      </View>
    );
  }

  const toggleTip = () => {
    setShowTip(!showTip);
  };

  return (
    <ScrollView style={styles.container}>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <Text style={styles.title}>✅ Error Explained!</Text>
        <Text style={styles.language}>Language: {result.language}</Text>
        
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>🤔 What went wrong?</Text>
          <Text style={styles.explanation}>{result.explanation}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>🔧 How to fix it:</Text>
          {result.steps && result.steps.map((step, index) => (
            <View key={index} style={styles.stepContainer}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity 
          style={styles.tipCard} 
          onPress={toggleTip}
        >
          <Text style={styles.tipHeader}>
            💡 Learning Tip {showTip ? '▲' : '▼'}
          </Text>
          {showTip && (
            <Text style={styles.tip}>
              This is a common {result.language} error that beginners encounter. 
              Don't worry - you're learning! Each error makes you a better programmer. 
              Keep practicing and these will become easier to spot and fix.
            </Text>
          )}
        </TouchableOpacity>

        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={styles.primaryButton} 
            onPress={onNavigateBack}
          >
            <Text style={styles.primaryButtonText}>Analyze Another Error</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.secondaryButton}
            onPress={() => {
              // Future: Add to saved errors or share functionality
              console.log('Feature coming soon: Save/Share');
            }}
          >
            <Text style={styles.secondaryButtonText}>Save for Later</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#27ae60',
    marginTop: 20,
    marginBottom: 10,
  },
  language: {
    fontSize: 14,
    textAlign: 'center',
    color: '#7f8c8d',
    marginBottom: 20,
  },
  card: {
    backgroundColor: 'white',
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
    color: '#2c3e50',
    marginBottom: 15,
  },
  explanation: {
    fontSize: 16,
    color: '#34495e',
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
    color: '#34495e',
    flex: 1,
    lineHeight: 22,
  },
  tipCard: {
    backgroundColor: '#fff3cd',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#f39c12',
  },
  tipHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: 5,
  },
  tip: {
    fontSize: 14,
    color: '#856404',
    lineHeight: 20,
    marginTop: 10,
  },
  actionButtons: {
    flexDirection: 'column',
    gap: 10,
  },
  primaryButton: {
    backgroundColor: '#3498db',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryButton: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#3498db',
  },
  secondaryButtonText: {
    color: '#3498db',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
