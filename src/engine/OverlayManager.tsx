import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { useCampaignStore } from '../store/useCampaignStore';
import { useTheme } from './ThemeContext';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// 1. Confetti Particle System (Mystery Gift Carnival)
const CONFETTI_COLORS = ['#EF4444', '#FBBF24', '#34D399', '#60A5FA', '#EC4899', '#A78BFA'];
const ConfettiOverlay: React.FC = () => {
  const particles = Array.from({ length: 20 }); // Reduced count for cleaner UI
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {particles.map((_, index) => {
        const startX = Math.random() * screenWidth;
        const size = 4 + Math.random() * 4; // Smaller size (4-8px instead of 6-14px)
        const color = CONFETTI_COLORS[index % CONFETTI_COLORS.length];
        const delay = Math.random() * 4000;
        const duration = 4500 + Math.random() * 3000; // Slower speed (4.5 - 7.5s)

        return (
          <ConfettiParticle
            key={index}
            startX={startX}
            size={size}
            color={color}
            delay={delay}
            duration={duration}
          />
        );
      })}
    </View>
  );
};

interface ConfettiParticleProps {
  startX: number;
  size: number;
  color: string;
  delay: number;
  duration: number;
}

const ConfettiParticle: React.FC<ConfettiParticleProps> = ({ startX, size, color, delay, duration }) => {
  const translateY = useSharedValue(-20);
  const translateX = useSharedValue(startX);
  const rotation = useSharedValue(0);

  useEffect(() => {
    translateY.value = withDelay(
      delay,
      withRepeat(
        withTiming(screenHeight + 20, {
          duration,
          easing: Easing.linear,
        }),
        -1, // Infinite repeat
        false
      )
    );

    rotation.value = withDelay(
      delay,
      withRepeat(
        withTiming(360, {
          duration: duration * 0.8,
          easing: Easing.linear,
        }),
        -1,
        false
      )
    );
    // Slight sway back and forth
    translateX.value = withDelay(
      delay,
      withRepeat(
        withTiming(startX + (Math.random() * 30 - 15), {
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        true // Reverse sway direction
      )
    );
  }, [delay, duration, startX, translateY, rotation, translateX]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateY: translateY.value },
        { translateX: translateX.value },
        { rotate: `${rotation.value}deg` },
      ],
      opacity: 0.2, // Subtle and professional backdrop opacity
    };
  });

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          width: size,
          height: size,
          backgroundColor: color,
          borderRadius: size % 2 === 0 ? 0 : size / 2, // Mix of squares and circles
        },
        animatedStyle,
      ]}
    />
  );
};

// 2. Pencil Rain System (Back to School)
const PencilOverlay: React.FC = () => {
  const items = Array.from({ length: 12 });
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {items.map((_, index) => {
        const startX = Math.random() * screenWidth;
        const delay = Math.random() * 5000;
        const duration = 5000 + Math.random() * 3000; // Slower pencil rain
        return (
          <PencilParticle
            key={index}
            startX={startX}
            delay={delay}
            duration={duration}
          />
        );
      })}
    </View>
  );
};

const PencilParticle: React.FC<{ startX: number; delay: number; duration: number }> = ({
  startX,
  delay,
  duration,
}) => {
  const translateY = useSharedValue(-40);
  const translateX = useSharedValue(startX);

  useEffect(() => {
    translateY.value = withDelay(
      delay,
      withRepeat(
        withTiming(screenHeight + 40, {
          duration,
          easing: Easing.linear,
        }),
        -1,
        false
      )
    );
  }, [delay, duration, translateY]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }, { translateX: translateX.value }, { rotate: '15deg' }],
      opacity: 0.18, // Subtle pencil rain
    };
  });

  return (
    <Animated.View style={[styles.pencilContainer, animatedStyle]}>
      {/* Pencil Visual representation */}
      <View style={styles.pencilLead} />
      <View style={styles.pencilBody} />
      <View style={styles.pencilEraser} />
    </Animated.View>
  );
};

// 3. Water Splash / Bubble system (Summer Playhouse)
const WaterOverlay: React.FC = () => {
  const bubbles = Array.from({ length: 15 });
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {bubbles.map((_, index) => {
        const startX = Math.random() * screenWidth;
        const size = 5 + Math.random() * 6; // Smaller bubbles (5-11px)
        const delay = Math.random() * 4500;
        const duration = 5000 + Math.random() * 3000; // Slower bubbles
        return (
          <WaterBubble
            key={index}
            startX={startX}
            size={size}
            delay={delay}
            duration={duration}
          />
        );
      })}
    </View>
  );
};

const WaterBubble: React.FC<{ startX: number; size: number; delay: number; duration: number }> = ({
  startX,
  size,
  delay,
  duration,
}) => {
  const translateY = useSharedValue(screenHeight + 20);
  const translateX = useSharedValue(startX);
  const opacity = useSharedValue(0.2); // Force low opacity

  useEffect(() => {
    // Bubbles rise upwards in Summer Playhouse
    translateY.value = withDelay(
      delay,
      withRepeat(
        withTiming(-20, {
          duration,
          easing: Easing.out(Easing.ease),
        }),
        -1,
        false
      )
    );

    opacity.value = withDelay(
      delay,
      withRepeat(
        withTiming(0.05, {
          duration,
          easing: Easing.linear,
        }),
        -1,
        false
      )
    );
  }, [delay, duration, translateY, opacity]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }, { translateX: translateX.value }],
      opacity: opacity.value,
    };
  });

  return (
    <Animated.View
      style={[
        styles.bubble,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
        animatedStyle,
      ]}
    />
  );
};

// Main Overlay Manager router
export const OverlayManager: React.FC = () => {
  // Campaign background dropping elements (particles, balls, pencils) disabled to maintain a premium clean Blinkit look.
  return null;
};

const styles = StyleSheet.create({
  particle: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  bubble: {
    position: 'absolute',
    left: 0,
    backgroundColor: 'rgba(56, 189, 248, 0.2)', // Subtly transparent bubble
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  pencilContainer: {
    position: 'absolute',
    left: 0,
    width: 4,
    height: 20,
    flexDirection: 'column',
  },
  pencilLead: {
    width: 0,
    height: 0,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderBottomWidth: 3,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#000000',
  },
  pencilBody: {
    width: 4,
    height: 12,
    backgroundColor: '#FBBF24',
  },
  pencilEraser: {
    width: 4,
    height: 3,
    backgroundColor: '#EC4899',
    borderBottomLeftRadius: 1,
    borderBottomRightRadius: 1,
  },
});

