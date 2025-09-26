import { Alert } from 'react-native';
import { getErrorHistory } from './storage';

export const checkForNewAchievements = async (newErrorCount) => {
  const history = await getErrorHistory();
  const totalErrors = history.length;
  
  // Check for milestone achievements
  const milestones = [
    { count: 1, title: "First Steps! 👶", message: "You analyzed your first error! Keep going!" },
    { count: 5, title: "Getting Started! 🚀", message: "5 errors analyzed! You're building momentum!" },
    { count: 10, title: "Problem Solver! 🧠", message: "10 errors down! You're becoming a debugging pro!" },
    { count: 25, title: "Debug Detective! 🕵️", message: "25 errors solved! Your skills are growing!" },
    { count: 50, title: "Error Whisperer! 👑", message: "50 errors conquered! You're a coding champion!" }
  ];
  
  const justUnlocked = milestones.find(m => m.count === totalErrors);
  
  if (justUnlocked) {
    setTimeout(() => {
      Alert.alert(
        `🎉 Achievement Unlocked!`,
        `${justUnlocked.title}\n\n${justUnlocked.message}`,
        [
          { text: 'Awesome!', style: 'default' }
        ]
      );
    }, 1500);
  }
};
