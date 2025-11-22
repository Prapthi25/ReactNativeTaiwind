import auth from '@react-native-firebase/auth';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../theme/theme';
import { Fonts } from '../theme/typography';

type HomeScreenProps = {
  onLogout?: () => void;
};

export const HomeScreen = ({ onLogout }: HomeScreenProps) => {
  const { colors } = useTheme();

  const signOut = async () => {
    await auth().signOut();
    onLogout && onLogout();
  };

  return (
    <View className="flex-1 items-center justify-center px-6" style={{ backgroundColor: colors.background }}>
      <Text 
        className="text-2xl mb-2" 
        style={{ color: colors.text, fontFamily: Fonts.Montserrat.ExtraBold }}
      >
        Welcome 👋
      </Text>
      <Text 
        className="text-sm mb-5" 
        style={{ color: colors.textSecondary, fontFamily: Fonts.Montserrat.Medium }}
      >
        You are now signed in.
      </Text>
      <TouchableOpacity 
        onPress={signOut} 
        className="px-4 py-2.5 rounded-lg"
        style={{ backgroundColor: colors.primary }}
      >
        <Text 
          className="text-base" 
          style={{ color: colors.primaryText, fontFamily: Fonts.Montserrat.SemiBold }}
        >
          Log out
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default HomeScreen;