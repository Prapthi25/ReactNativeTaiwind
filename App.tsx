/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import { NewAppScreen } from '@react-native/new-app-screen';
import { StatusBar, StyleSheet, useColorScheme, View, Text, TextInput, ActivityIndicator } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { DefaultFont, Fonts } from './src/theme/typography';
import firebase from '@react-native-firebase/app';
import { useEffect, useState, useCallback } from 'react';
import { ThemeProvider, useTheme } from './src/theme/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import OnboardingScreen from './src/screens/OnboardingScreen';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import PhoneLoginScreen from './src/screens/PhoneLoginScreen';
import HomeScreen from './src/screens/HomeScreen';

// Set global default font for Text and TextInput at module load
// You can override per-component by specifying fontFamily in styles
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const anyText = Text as any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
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
      // If storage fails, default to showing onboarding once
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
    <View style={[styles.container, { backgroundColor: colors.background }]}>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent :'center',
    alignItems:'center'
  },
  regular :{
    fontFamily : Fonts.Montserrat.ExtraBold,
    fontSize:24,
  }
});

export default App;
