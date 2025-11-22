import React, { useMemo, useRef, useState } from 'react';
import { FlatList, Text, TouchableOpacity, View, ViewToken, useWindowDimensions } from 'react-native';
import { useTheme } from '../theme/theme';
import { Fonts } from '../theme/typography';

type Slide = {
  key: string;
  title: string;
  subtitle: string;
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
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
      <FlatList
        ref={listRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.key}
        renderItem={({ item }) => (
          <View className="flex-1 justify-center px-6" style={{ width }}>
            <View className="gap-3">
              <Text 
                className="text-[26px] leading-8" 
                style={{ color: colors.text, fontFamily: Fonts.Montserrat.ExtraBold }}
              >
                {item.title}
              </Text>
              <Text 
                className="text-base leading-[22px]" 
                style={{ color: colors.textSecondary, fontFamily: Fonts.Montserrat.Medium }}
              >
                {item.subtitle}
              </Text>
            </View>
          </View>
        )}
        onViewableItemsChanged={handleViewableItemsChanged.current}
        viewabilityConfig={viewabilityConfig.current}
      />

      <View className="px-6 py-4 gap-4">
        {/* Dots Indicator */}
        <View className="flex-row justify-center items-center gap-2">
          {slides.map((_, idx) => {
            const active = idx === currentIndex;
            return (
              <View
                key={idx}
                className="h-2 rounded"
                style={{
                  backgroundColor: active ? colors.primary : colors.border,
                  width: active ? 18 : 8,
                }}
              />
            );
          })}
        </View>

        {/* Actions */}
        <View className="flex-row justify-between items-center">
          <TouchableOpacity onPress={onSkip ?? onDone} accessibilityRole="button">
            <Text 
              className="text-base" 
              style={{ color: colors.textSecondary, fontFamily: Fonts.Montserrat.Medium }}
            >
              Skip
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={goNext}
            accessibilityRole="button"
            className="rounded-lg px-4 py-2.5"
            style={{ backgroundColor: colors.primary }}
          >
            <Text 
              className="text-base" 
              style={{ color: colors.primaryText, fontFamily: Fonts.Montserrat.SemiBold }}
            >
              {isLast ? 'Get Started' : 'Next'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default OnboardingScreen;