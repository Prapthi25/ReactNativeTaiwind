import AsyncStorage from '@react-native-async-storage/async-storage';
import firebase from '@react-native-firebase/app';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StatusBar, Text, TextInput, useColorScheme, View } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import HomeScreen from './src/screens/HomeScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import PhoneLoginScreen from './src/screens/PhoneLoginScreen';
import { ThemeProvider, useTheme } from './src/theme/theme';
import { DefaultFont } from './src/theme/typography';

// Set global default font for Text and TextInput at module load
const anyText = Text as any;
const anyTextInput = TextInput as any;
anyText.defaultProps = anyText.defaultProps || {};
anyText.defaultProps.style = [anyText.defaultProps.style, { fontFamily: DefaultFont }];
anyTextInput.defaultProps = anyTextInput.defaultProps || {};
anyTextInput.defaultProps.style = [anyTextInput.defaultProps.style, { fontFamily: DefaultFont }];

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  useEffect(() => {
    console.log('Firebase App:', firebase.app().name);
  }, []);

  return (
    <SafeAreaProvider>
      <ThemeProvider colorScheme={isDarkMode ? 'dark' : 'light'}>
        <ThemedAppContent />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function ThemedAppContent() {
  const { colors, isDark } = useTheme();
  const safeAreaInsets = useSafeAreaInsets();
  const [isLoading, setIsLoading] = useState(true);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState<boolean | null>(null);
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);

  const ONBOARDING_KEY = 'has_seen_onboarding_v1';

  const loadFlag = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(ONBOARDING_KEY);
      setHasSeenOnboarding(stored === 'true');
    } catch (e) {
      setHasSeenOnboarding(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFlag();
  }, [loadFlag]);

  const handleOnboardingDone = useCallback(async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
      setHasSeenOnboarding(true);
    } catch (e) {
      setHasSeenOnboarding(true);
    }
  }, []);

  useEffect(() => {
    const sub = auth().onAuthStateChanged((u: FirebaseAuthTypes.User | null) => {
      setUser(u);
    });
    return sub;
  }, []);

  return (
    <View className="flex-1 justify-center items-center" style={{ backgroundColor: colors.background }}>
      <StatusBar
        translucent={false}
        backgroundColor={colors.background}
        barStyle={isDark ? 'light-content' : 'dark-content'}
      />

      {isLoading ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : !hasSeenOnboarding ? (
        <OnboardingScreen onDone={handleOnboardingDone} />
      ) : user ? (
        <HomeScreen />
      ) : (
        <PhoneLoginScreen onSuccess={(u) => setUser(u)} />
      )}
    </View>
  );
}

export default App;