import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../theme/theme';
import { Fonts } from '../theme/typography';
import auth from '@react-native-firebase/auth';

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
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Welcome 👋</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>You are now signed in.</Text>
      <TouchableOpacity onPress={signOut} style={[styles.btn, { backgroundColor: colors.primary }]}>
        <Text style={[styles.btnText, { color: colors.primaryText }]}>Log out</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontFamily: Fonts.Montserrat.ExtraBold,
    fontSize: 24,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: Fonts.Montserrat.Medium,
    fontSize: 14,
    marginBottom: 20,
  },
  btn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  btnText: {
    fontFamily: Fonts.Montserrat.SemiBold,
    fontSize: 16,
  },
});

export default HomeScreen;


