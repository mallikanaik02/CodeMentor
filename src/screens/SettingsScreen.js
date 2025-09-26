import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView,
  Switch,
  Alert
} from 'react-native';

export default function SettingsScreen({ onNavigateBack }) {
  const [settings, setSettings] = useState({
    darkMode: false,
    notifications: true,
    aiAccuracy: 'High',
    autoSave: true,
    soundEffects: false,
    vibration: true,
    language: 'English',
    fontSize: 'Medium',
    animationSpeed: 'Normal',
    autoCorrect: true,
    codeHighlighting: true,
    lineNumbers: true,
    wordWrap: false,
    tutorialMode: true,
    advancedMode: false,
    dataUsage: 'WiFi Only',
    cachingEnabled: true,
    offlineMode: false,
    backgroundSync: true,
    errorReporting: true,
    analytics: false,
    betaFeatures: false,
    hapticFeedback: true,
    autoComplete: true,
    spellCheck: true,
    debugMode: false
  });

  const toggleSetting = (key) => {
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const cycleSetting = (key, options) => {
    const currentIndex = options.indexOf(settings[key]);
    const nextIndex = (currentIndex + 1) % options.length;
    setSettings(prev => ({
      ...prev,
      [key]: options[nextIndex]
    }));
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

        {/* Display & Theme */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎨 Display & Theme</Text>
          
          <View style={styles.settingItem}>
            <Text style={styles.settingName}>Dark Mode</Text>
            <Switch
              value={settings.darkMode}
              onValueChange={() => toggleSetting('darkMode')}
              trackColor={{ false: '#ccc', true: '#3498db' }}
            />
          </View>

          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => cycleSetting('fontSize', ['Small', 'Medium', 'Large', 'Extra Large'])}
          >
            <Text style={styles.settingName}>Font Size</Text>
            <Text style={styles.settingValue}>{settings.fontSize}</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => cycleSetting('animationSpeed', ['Slow', 'Normal', 'Fast', 'Off'])}
          >
            <Text style={styles.settingName}>Animation Speed</Text>
            <Text style={styles.settingValue}>{settings.animationSpeed}</Text>
          </TouchableOpacity>
        </View>

        {/* AI & Analysis */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🤖 AI & Analysis</Text>
          
          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => cycleSetting('aiAccuracy', ['Basic', 'Standard', 'High', 'Maximum'])}
          >
            <Text style={styles.settingName}>AI Accuracy Level</Text>
            <Text style={styles.settingValue}>{settings.aiAccuracy}</Text>
          </TouchableOpacity>

          <View style={styles.settingItem}>
            <Text style={styles.settingName}>Auto-Correct Suggestions</Text>
            <Switch
              value={settings.autoCorrect}
              onValueChange={() => toggleSetting('autoCorrect')}
              trackColor={{ false: '#ccc', true: '#27ae60' }}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingName}>Advanced Mode</Text>
            <Switch
              value={settings.advancedMode}
              onValueChange={() => toggleSetting('advancedMode')}
              trackColor={{ false: '#ccc', true: '#8e44ad' }}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingName}>Tutorial Mode</Text>
            <Switch
              value={settings.tutorialMode}
              onValueChange={() => toggleSetting('tutorialMode')}
              trackColor={{ false: '#ccc', true: '#f39c12' }}
            />
          </View>
        </View>

        {/* Code Editor */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💻 Code Editor</Text>
          
          <View style={styles.settingItem}>
            <Text style={styles.settingName}>Syntax Highlighting</Text>
            <Switch
              value={settings.codeHighlighting}
              onValueChange={() => toggleSetting('codeHighlighting')}
              trackColor={{ false: '#ccc', true: '#e67e22' }}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingName}>Line Numbers</Text>
            <Switch
              value={settings.lineNumbers}
              onValueChange={() => toggleSetting('lineNumbers')}
              trackColor={{ false: '#ccc', true: '#3498db' }}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingName}>Word Wrap</Text>
            <Switch
              value={settings.wordWrap}
              onValueChange={() => toggleSetting('wordWrap')}
              trackColor={{ false: '#ccc', true: '#9b59b6' }}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingName}>Auto Complete</Text>
            <Switch
              value={settings.autoComplete}
              onValueChange={() => toggleSetting('autoComplete')}
              trackColor={{ false: '#ccc', true: '#1abc9c' }}
            />
          </View>
        </View>

        {/* Notifications & Sounds */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔔 Notifications & Audio</Text>
          
          <View style={styles.settingItem}>
            <Text style={styles.settingName}>Push Notifications</Text>
            <Switch
              value={settings.notifications}
              onValueChange={() => toggleSetting('notifications')}
              trackColor={{ false: '#ccc', true: '#27ae60' }}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingName}>Sound Effects</Text>
            <Switch
              value={settings.soundEffects}
              onValueChange={() => toggleSetting('soundEffects')}
              trackColor={{ false: '#ccc', true: '#e74c3c' }}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingName}>Vibration</Text>
            <Switch
              value={settings.vibration}
              onValueChange={() => toggleSetting('vibration')}
              trackColor={{ false: '#ccc', true: '#f39c12' }}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingName}>Haptic Feedback</Text>
            <Switch
              value={settings.hapticFeedback}
              onValueChange={() => toggleSetting('hapticFeedback')}
              trackColor={{ false: '#ccc', true: '#34495e' }}
            />
          </View>
        </View>

        {/* Data & Sync */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💾 Data & Sync</Text>
          
          <View style={styles.settingItem}>
            <Text style={styles.settingName}>Auto-Save Progress</Text>
            <Switch
              value={settings.autoSave}
              onValueChange={() => toggleSetting('autoSave')}
              trackColor={{ false: '#ccc', true: '#2ecc71' }}
            />
          </View>

          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => cycleSetting('dataUsage', ['WiFi Only', 'WiFi + Cellular', 'Always Ask'])}
          >
            <Text style={styles.settingName}>Data Usage</Text>
            <Text style={styles.settingValue}>{settings.dataUsage}</Text>
          </TouchableOpacity>

          <View style={styles.settingItem}>
            <Text style={styles.settingName}>Enable Caching</Text>
            <Switch
              value={settings.cachingEnabled}
              onValueChange={() => toggleSetting('cachingEnabled')}
              trackColor={{ false: '#ccc', true: '#16a085' }}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingName}>Offline Mode</Text>
            <Switch
              value={settings.offlineMode}
              onValueChange={() => toggleSetting('offlineMode')}
              trackColor={{ false: '#ccc', true: '#95a5a6' }}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingName}>Background Sync</Text>
            <Switch
              value={settings.backgroundSync}
              onValueChange={() => toggleSetting('backgroundSync')}
              trackColor={{ false: '#ccc', true: '#3498db' }}
            />
          </View>
        </View>

        {/* Privacy & Security */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔒 Privacy & Security</Text>
          
          <View style={styles.settingItem}>
            <Text style={styles.settingName}>Error Reporting</Text>
            <Switch
              value={settings.errorReporting}
              onValueChange={() => toggleSetting('errorReporting')}
              trackColor={{ false: '#ccc', true: '#e74c3c' }}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingName}>Analytics & Usage Data</Text>
            <Switch
              value={settings.analytics}
              onValueChange={() => toggleSetting('analytics')}
              trackColor={{ false: '#ccc', true: '#f39c12' }}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingName}>Spell Check</Text>
            <Switch
              value={settings.spellCheck}
              onValueChange={() => toggleSetting('spellCheck')}
              trackColor={{ false: '#ccc', true: '#9b59b6' }}
            />
          </View>
        </View>

        {/* Advanced */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚙️ Advanced</Text>
          
          <View style={styles.settingItem}>
            <Text style={styles.settingName}>Beta Features</Text>
            <Switch
              value={settings.betaFeatures}
              onValueChange={() => toggleSetting('betaFeatures')}
              trackColor={{ false: '#ccc', true: '#e67e22' }}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingName}>Debug Mode</Text>
            <Switch
              value={settings.debugMode}
              onValueChange={() => toggleSetting('debugMode')}
              trackColor={{ false: '#ccc', true: '#c0392b' }}
            />
          </View>

          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => cycleSetting('language', ['English', 'Spanish', 'French', 'German', 'Chinese', 'Japanese'])}
          >
            <Text style={styles.settingName}>App Language</Text>
            <Text style={styles.settingValue}>{settings.language}</Text>
          </TouchableOpacity>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionSection}>
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: '#3498db' }]}
            onPress={() => Alert.alert('Export', 'Data exported successfully!')}
          >
            <Text style={styles.actionButtonText}>📤 Export Settings</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: '#27ae60' }]}
            onPress={() => Alert.alert('Backup', 'Settings backed up to cloud!')}
          >
            <Text style={styles.actionButtonText}>☁️ Backup to Cloud</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: '#f39c12' }]}
            onPress={() => Alert.alert('Reset', 'All settings reset to default!')}
          >
            <Text style={styles.actionButtonText}>🔄 Reset to Default</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: '#e74c3c' }]}
            onPress={() => Alert.alert('Clear', 'All data cleared!')}
          >
            <Text style={styles.actionButtonText}>🗑️ Clear All Data</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>CodeMentor v1.0.0</Text>
          <Text style={styles.footerText}>Made with ❤️ for developers</Text>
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
    backgroundColor: 'white',
    margin: 15,
    borderRadius: 10,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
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
    borderBottomColor: '#ecf0f1',
  },
  settingName: {
    fontSize: 14,
    color: '#34495e',
    flex: 1,
  },
  settingValue: {
    fontSize: 14,
    color: '#3498db',
    fontWeight: '600',
  },
  actionSection: {
    margin: 15,
  },
  actionButton: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    alignItems: 'center',
    padding: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#95a5a6',
    textAlign: 'center',
  },
});
