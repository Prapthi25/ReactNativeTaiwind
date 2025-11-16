import React, { useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ViewToken, useWindowDimensions, TouchableOpacity } from 'react-native';
import { useTheme } from '../theme/theme';
import { Fonts } from '../theme/typography';

type Slide = {
  key: string;
  title: string;
  subtitle: string;
  // In a future iteration, we can add image/illustration per slide
  // image?: ImageSourcePropType;
};

type OnboardingScreenProps = {
  onDone: () => void;
  onSkip?: () => void;
};

export const OnboardingScreen = ({ onDone, onSkip }: OnboardingScreenProps) => {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [currentIndex, setCurrentIndex] = useState(0);
  const listRef = useRef<FlatList<Slide>>(null);

  const slides = useMemo<Slide[]>(
    () => [
      {
        key: 'discover',
        title: 'Welcome to CityOnMob Business',
        subtitle: 'Manage your business presence and reach more customers, all in one place.',
      },
      {
        key: 'manage',
        title: 'Manage Offerings Effortlessly',
        subtitle: 'Create, update, and showcase your services and products with ease.',
      },
      {
        key: 'insights',
        title: 'Track Performance',
        subtitle: 'Get insights to help you make smarter decisions and grow faster.',
      },
    ],
    []
  );

  const handleViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: Array<ViewToken> }) => {
      if (viewableItems.length > 0) {
        const first = viewableItems[0];
        if (typeof first.index === 'number') {
          setCurrentIndex(first.index);
        }
      }
    }
  );

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 60,
  });

  const isLast = currentIndex === slides.length - 1;

  const goNext = () => {
    if (isLast) {
      onDone();
      return;
    }
    const nextIndex = currentIndex + 1;
    listRef.current?.scrollToIndex({ index: nextIndex, animated: true });
    setCurrentIndex(nextIndex);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        ref={listRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.key}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={styles.slideContent}>
              <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{item.subtitle}</Text>
            </View>
          </View>
        )}
        onViewableItemsChanged={handleViewableItemsChanged.current}
        viewabilityConfig={viewabilityConfig.current}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {slides.map((_, idx) => {
            const active = idx === currentIndex;
            return (
              <View
                key={idx}
                style={[
                  styles.dot,
                  {
                    backgroundColor: active ? colors.primary : colors.border,
                    width: active ? 18 : 8,
                  },
                ]}
              />
            );
          })}
        </View>
        <View style={styles.actions}>
          <TouchableOpacity onPress={onSkip ?? onDone} accessibilityRole="button">
            <Text style={[styles.skip, { color: colors.textSecondary }]}>Skip</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={goNext}
            accessibilityRole="button"
            style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.primaryBtnText, { color: colors.primaryText }]}>{isLast ? 'Get Started' : 'Next'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  slideContent: {
    gap: 12,
  },
  title: {
    fontFamily: Fonts.Montserrat.ExtraBold,
    fontSize: 26,
    lineHeight: 32,
  },
  subtitle: {
    fontFamily: Fonts.Montserrat.Medium,
    fontSize: 16,
    lineHeight: 22,
  },
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    gap: 16,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skip: {
    fontFamily: Fonts.Montserrat.Medium,
    fontSize: 16,
  },
  primaryBtn: {
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  primaryBtnText: {
    fontFamily: Fonts.Montserrat.SemiBold,
    fontSize: 16,
  },
});

export default OnboardingScreen;


