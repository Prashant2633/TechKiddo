import React, { useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';

export const SkeletonLoader: React.FC = () => {
  const opacity = useSharedValue(0.35);

  useEffect(() => {
    // Pulse animation for shimmer effect
    opacity.value = withRepeat(
      withTiming(0.7, {
        duration: 800,
        easing: Easing.inOut(Easing.ease),
      }),
      -1, // Infinite
      true // Reverse direction
    );
  }, [opacity]);

  const pulseStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    };
  });

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* 1. Hero Banner Skeleton */}
      <Animated.View style={[styles.heroSkeleton, pulseStyle]} />

      {/* 2. Category Strip Skeleton */}
      <View style={styles.categoryRow}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Animated.View
            key={i}
            style={[
              styles.categoryPillSkeleton,
              pulseStyle,
              { width: [90, 80, 100, 75, 95][i % 5] },
            ]}
          />
        ))}
      </View>

      {/* 3. Section Title Skeleton */}
      <Animated.View style={[styles.titleSkeleton, pulseStyle]} />

      {/* 4. Product Cards Horizontal Strip Skeleton */}
      <View style={styles.productsRow}>
        {Array.from({ length: 3 }).map((_, i) => (
          <View key={i} style={styles.cardSkeleton}>
            {/* Image Squircle wrapper */}
            <Animated.View style={[styles.imageSquircleSkeleton, pulseStyle]} />
            {/* Name lines */}
            <Animated.View style={[styles.lineShortSkeleton, pulseStyle, { width: '40%' }]} />
            <Animated.View style={[styles.lineSkeleton, pulseStyle, { width: '85%' }]} />
            <Animated.View style={[styles.lineSkeleton, pulseStyle, { width: '60%' }]} />
            {/* Price & Add button row */}
            <View style={styles.cardFooterSkeleton}>
              <Animated.View style={[styles.lineShortSkeleton, pulseStyle, { width: '30%', height: 18 }]} />
              <Animated.View style={[styles.buttonSkeleton, pulseStyle]} />
            </View>
          </View>
        ))}
      </View>

      {/* 5. Another Title Skeleton */}
      <Animated.View style={[styles.titleSkeleton, pulseStyle, { marginTop: 24, width: '50%' }]} />

      {/* 6. Product Grid (2x2) Skeleton */}
      <View style={styles.gridSkeleton}>
        {Array.from({ length: 4 }).map((_, i) => (
          <View key={i} style={[styles.cardSkeleton, { width: '47%', marginRight: 0 }]}>
            <Animated.View style={[styles.imageSquircleSkeleton, pulseStyle]} />
            <Animated.View style={[styles.lineShortSkeleton, pulseStyle, { width: '50%' }]} />
            <Animated.View style={[styles.lineSkeleton, pulseStyle]} />
            <View style={styles.cardFooterSkeleton}>
              <Animated.View style={[styles.lineShortSkeleton, pulseStyle, { width: '35%' }]} />
              <Animated.View style={[styles.buttonSkeleton, pulseStyle]} />
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6', // Off-white canvas matching the commerce background
    paddingTop: 16,
  },
  heroSkeleton: {
    height: 160,
    marginHorizontal: 16,
    borderRadius: 16,
    backgroundColor: '#E2E8F0',
    marginBottom: 16,
  },
  categoryRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 24,
    gap: 10,
  },
  categoryPillSkeleton: {
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E2E8F0',
  },
  titleSkeleton: {
    height: 20,
    width: '60%',
    marginLeft: 16,
    borderRadius: 4,
    backgroundColor: '#E2E8F0',
    marginBottom: 16,
  },
  productsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 24,
  },
  cardSkeleton: {
    width: 150,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  imageSquircleSkeleton: {
    height: 100,
    borderRadius: 12,
    backgroundColor: '#E2E8F0',
    marginBottom: 10,
  },
  lineSkeleton: {
    height: 10,
    borderRadius: 4,
    backgroundColor: '#E2E8F0',
    marginBottom: 6,
  },
  lineShortSkeleton: {
    height: 10,
    borderRadius: 4,
    backgroundColor: '#E2E8F0',
    marginBottom: 8,
  },
  cardFooterSkeleton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  buttonSkeleton: {
    height: 28,
    width: 50,
    borderRadius: 14,
    backgroundColor: '#E2E8F0',
  },
  gridSkeleton: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    justifyContent: 'space-between',
    rowGap: 16,
    paddingBottom: 40,
  },
});
