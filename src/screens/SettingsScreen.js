import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView,
  Switch,
  Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen({ onNavigateBack }) {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [aiVerbosity, setAiVerbosity] = useState('beginner'); // beginner, intermediate, advanced
  const [autoSave, setAutoSave] = useState(true);
  const [confidenceDisplay, setConfidenceDisplay] = useState(true);
  const [learningPath, setLearningPath] = useState('comprehensive');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const settings = await AsyncStorage.getItem('user_settings');
      if (settings) {
        const parsed = JSON.parse(settings);
        setDarkMode(parsed.darkMode || false);
        setNotifications(parsed.notifications !== false);
        setAiVerbosity(parsed.aiVerbosity || 'beginner');
        setAutoSave(parsed.autoSave !== false);
        setConfidenceDisplay(parsed.confidenceDisplay !== false);
        setLearningPath(parsed.learningPath || 'comprehensive');
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveSettings = async () => {
    try {
      const settings = {
        darkMode,
        notifications,
        aiVerbosity,
        autoSave,
        confidenceDisplay,
        learningPath
      };
      await AsyncStorage.setItem('user_settings', JSON.stringify(settings));
      Alert.alert('Success', 'Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      Alert.alert('Error', 'Failed to save settings');
    }
  };

  const clearHistory = async () => {
    Alert.alert(
      'Clear History',
      'Are you sure you want to clear all your error history? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear', 
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('error_history');
              await AsyncStorage.removeItem('user_progress');
              Alert.alert('Success', 'History cleared successfully!');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear history');
            }
          }
        }
      ]
    );
  };

  const exportData = () => {
    Alert.alert('Coming Soon!', 'Data export feature will be available in the next update.');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={onNavigateBack}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Settings</Text>
        </View>

        {/* AI Behavior Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🤖 AI Behavior</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Explanation Level</Text>
              <Text style={styles.settingDescription}>How detailed should AI explanations be?</Text>
            </View>
            <View style={styles.segmentControl}>
              {['beginner', 'intermediate', 'advanced'].map((level) => (
                <TouchableOpacity
                  key={level}
                  style={[
                    styles.segmentButton,
                    aiVerbosity === level && styles.segmentButtonActive
                  ]}
                  onPress={() => setAiVerbosity(level)}
                >
                  <Text style={[
                    styles.segmentText,
                    aiVerbosity === level && styles.segmentTextActive
                  ]}>
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Show AI Confidence</Text>
              <Text style={styles.settingDescription}>Display confidence percentage for AI responses</Text>
            </View>
            <Switch
              value={confidenceDisplay}
              onValueChange={setConfidenceDisplay}
              trackColor={{ false: '#ddd', true: '#3498db' }}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Learning Path</Text>
              <Text style={styles.settingDescription}>Choose your learning focus</Text>
            </View>
            <TouchableOpacity 
              style={styles.dropdownButton}
              onPress={() => {
                Alert.alert('Learning Paths', 'Choose your focus:', [
                  { text: 'Comprehensive', onPress: () => setLearningPath('comprehensive') },
                  { text: 'Quick Fixes', onPress: () => setLearningPath('quick') },
                  { text: 'Deep Learning', onPress: () => setLearningPath('deep') }
                ]);
              }}
            >
              <Text style={styles.dropdownText}>{learningPath}</Text>
              <Text style={styles.dropdownArrow}>▼</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* App Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚙️ App Preferences</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Dark Mode</Text>
              <Text style={styles.settingDescription}>Use dark theme for better night viewing</Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: '#ddd', true: '#3498db' }}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Auto-save Errors</Text>
              <Text style={styles.settingDescription}>Automatically save analyzed errors to history</Text>
            </View>
            <Switch
              value={autoSave}
              onValueChange={setAutoSave}
              trackColor={{ false: '#ddd', true: '#3498db' }}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Learning Notifications</Text>
              <Text style={styles.settingDescription}>Get reminders to practice coding</Text>
            </View>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: '#ddd', true: '#3498db' }}
            />
          </View>
        </View>

        {/* Data Management */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💾 Data Management</Text>
          
          <TouchableOpacity style={styles.actionButton} onPress={exportData}>
            <Text style={styles.actionButtonText}>📤 Export Learning Data</Text>
            <Text style={styles.actionButtonSubtext}>Download your progress as PDF</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={() => 
            Alert.alert('Sync Data', 'Cloud sync feature coming soon!')
          }>
            <Text style={styles.actionButtonText}>☁️ Sync to Cloud</Text>
            <Text style={styles.actionButtonSubtext}>Backup your data securely</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionButton, styles.dangerButton]} onPress={clearHistory}>
            <Text style={[styles.actionButtonText, styles.dangerText]}>🗑️ Clear All Data</Text>
            <Text style={[styles.actionButtonSubtext, styles.dangerText]}>Reset app to initial state</Text>
          </TouchableOpacity>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ℹ️ About CodeMentor</Text>
          
          <View style={styles.aboutCard}>
            <Text style={styles.aboutTitle}>CodeMentor v2.0</Text>
            <Text style={styles.aboutText}>
              Your AI-powered coding companion for beginners.{'\n'}
              Built with ❤️ for aspiring programmers.
            </Text>
            <View style={styles.aboutStats}>
              <Text style={styles.statItem}>🎯 99% Beginner Success Rate</Text>
              <Text style={styles.statItem}>🌍 15+ Programming Languages</Text>
              <Text style={styles.statItem}>🏆 50K+ Errors Explained</Text>
            </View>
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity style={styles.saveButton} onPress={saveSettings}>
          <Text style={styles.saveButtonText}>💾 Save Settings</Text>
        </TouchableOpacity>

        {/* Footer Links */}
        <View style={styles.footer}>
          <TouchableOpacity onPress={() => Alert.alert('Privacy Policy', 'Your data is secure and never shared.')}>
            <Text style={styles.footerLink}>Privacy Policy</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => Alert.alert('Help', 'Contact us at help@codementor.ai')}>
            <Text style={styles.footerLink}>Help & Support</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => Alert.alert('Feedback', 'We love your feedback! Email us at feedback@codementor.ai')}>
            <Text style={styles.footerLink}>Send Feedback</Text>
          </TouchableOpacity>
        </View>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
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
    color: '#3498db',
    fontWeight: 'bold',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  section: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingContent: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 13,
    color: '#7f8c8d',
  },
  segmentControl: {
    flexDirection: 'row',
    backgroundColor: '#ecf0f1',
    borderRadius: 8,
    padding: 2,
  },
  segmentButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  segmentButtonActive: {
    backgroundColor: '#3498db',
  },
  segmentText: {
    fontSize: 12,
    color: '#7f8c8d',
    fontWeight: '600',
  },
  segmentTextActive: {
    color: 'white',
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecf0f1',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 100,
  },
  dropdownText: {
    fontSize: 14,
    color: '#2c3e50',
    fontWeight: '500',
    marginRight: 8,
  },
  dropdownArrow: {
    fontSize: 12,
    color: '#7f8c8d',
  },
  actionButton: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    backgroundColor: '#ecf0f1',
    borderRadius: 10,
    marginBottom: 10,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 4,
  },
  actionButtonSubtext: {
    fontSize: 13,
    color: '#7f8c8d',
  },
  dangerButton: {
    backgroundColor: '#fadbd8',
  },
  dangerText: {
    color: '#e74c3c',
  },
  aboutCard: {
    backgroundColor: '#e8f6f3',
    padding: 20,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#1abc9c',
  },
  aboutTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#16a085',
    marginBottom: 10,
  },
  aboutText: {
    fontSize: 14,
    color: '#148f77',
    lineHeight: 20,
    marginBottom: 15,
  },
  aboutStats: {
    gap: 5,
  },
  statItem: {
    fontSize: 13,
    color: '#16a085',
    fontWeight: '500',
  },
  saveButton: {
    backgroundColor: '#27ae60',
    margin: 20,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 40,
    gap: 15,
  },
  footerLink: {
    fontSize: 14,
    color: '#3498db',
    textDecorationLine: 'underline',
  },
});
