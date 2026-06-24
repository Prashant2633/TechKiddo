import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Platform, findNodeHandle } from 'react-native';
import gsap from 'gsap';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { SDUIAction } from '../types/sdui';
import { useTheme } from '../engine/ThemeContext';
import { handleAction } from '../engine/ActionDispatcher';
import { useTrackRender } from '../utils/performance';

const { width: SCREEN_W } = Dimensions.get('window');

interface BannerHeroProps {
  block: {
    id: string;
    imageUrl: string;
    title?: string;
    subtitle?: string;
    action?: SDUIAction;
  };
}

// ── Campaign-specific showcase designs ───────────────────────────────────────
const getCampaignDesign = (id: string, title?: string) => {
  const t = (title ?? '').toLowerCase();
  if (t.includes('carnival') || t.includes('mystery') || id.includes('banner_002')) {
    return 'mystery';
  }
  if (t.includes('school') || t.includes('stationery')) {
    return 'school';
  }
  if (t.includes('summer') || t.includes('pool') || t.includes('splash')) {
    return 'summer';
  }
  return 'generic';
};

// ── Confetti Particle (lightweight, pure CSS rendering) ───────────────────────
const ConfettiDot: React.FC<{ index: number }> = ({ index }) => {
  const y = useSharedValue(0);
  const colors = ['#FBBF24', '#F472B6', '#60A5FA', '#34D399', '#A78BFA', '#FB923C'];
  const color  = colors[index % colors.length];
  const size   = 5 + (index % 3) * 2;
  const startX = 24 + (index % 8) * 28;

  useEffect(() => {
    y.value = withRepeat(
      withTiming(130, { duration: 2500 + (index % 4) * 600, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { translateX: startX }],
    opacity: y.value > 110 ? 0 : 0.7,
  }));

  return (
    <Animated.View
      style={[{ position: 'absolute', top: 0, width: size, height: size, backgroundColor: color, borderRadius: index % 2 === 0 ? 0 : size / 2 }, animStyle]}
    />
  );
};

export const BannerHero: React.FC<BannerHeroProps> = React.memo(({ block }) => {
  const { id, title, subtitle, action } = block;
  useTrackRender(id, 'BannerHero');

  const { theme, primaryShared, secondaryShared, accentShared, borderRadiusShared } = useTheme();

  const pressScale = useSharedValue(1);
  const floatY     = useSharedValue(0);

  const containerRef = useRef<View>(null);

  const getDOMNode = (ref: React.RefObject<any>) => {
    if (!ref.current) return null;
    if (Platform.OS !== 'web') return null;
    try {
      return findNodeHandle(ref.current) as any;
    } catch (e) {
      return ref.current;
    }
  };

  useEffect(() => {
    floatY.value = withRepeat(
      withTiming(-6, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );

    const node = getDOMNode(containerRef);
    if (node) {
      gsap.fromTo(
        node,
        { scale: 0.9, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.7, delay: 0.15, ease: 'elastic.out(1, 0.75)' }
      );
    }
  }, []);

  const handleMouseEnter = () => {
    const node = getDOMNode(containerRef);
    if (node) {
      gsap.to(node, {
        y: -5,
        boxShadow: '0 12px 24px rgba(0,0,0,0.15)',
        duration: 0.3,
        ease: 'power2.out',
      });
    }
  };

  const handleMouseLeave = () => {
    const node = getDOMNode(containerRef);
    if (node) {
      gsap.to(node, {
        y: 0,
        boxShadow: 'none',
        duration: 0.3,
        ease: 'power2.out',
      });
    }
  };

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  const cardStyle = useAnimatedStyle(() => ({
    backgroundColor: primaryShared.value,
    borderRadius: borderRadiusShared.value,
    transform: [{ scale: pressScale.value }],
  }));

  const ctaStyle = useAnimatedStyle(() => ({
    backgroundColor: accentShared.value,
    borderRadius: 24,
  }));

  const design = getCampaignDesign(id, title);

  const handlePress = () => {
    if (action) handleAction(action);
  };

  const onPressIn  = () => { pressScale.value = withSpring(0.98); };
  const onPressOut = () => { pressScale.value = withSpring(1); };

  // ── Mystery Carnival card ──────────────────────────────────────────────
  if (design === 'mystery') {
    return (
      <Animated.View
        ref={containerRef as any}
        {...{ onMouseEnter: handleMouseEnter, onMouseLeave: handleMouseLeave } as any}
        style={[styles.card, cardStyle]}
      >
        {/* Confetti particles overlay */}
        <View style={styles.confettiLayer} pointerEvents="none">
          {Array.from({ length: 10 }).map((_, i) => <ConfettiDot key={i} index={i} />)}
        </View>

        <TouchableOpacity
          activeOpacity={0.95}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          onPress={handlePress}
          disabled={!action}
          style={styles.cardInner}
        >
          {/* Text side */}
          <View style={styles.textSide}>
            <View style={styles.campaignPill}>
              <Text style={styles.campaignPillText}>🎁 MYSTERY CARNIVAL</Text>
            </View>
            <Text style={styles.heroTitle}>Unlock{'\n'}Surprise Gifts</Text>
            <Text style={styles.heroSubtitle}>Guaranteed reward on orders above ₹499</Text>

            {action && (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handlePress}
                onPressIn={onPressIn}
                onPressOut={onPressOut}
              >
                <Animated.View style={[styles.ctaBtn, ctaStyle]}>
                  <Text style={styles.ctaBtnText}>Get Reward ⚡</Text>
                </Animated.View>
              </TouchableOpacity>
            )}
          </View>

          {/* Floating gift box illustration */}
          <Animated.View style={[styles.illustrationWrap, floatStyle]}>
            <View style={styles.giftCap} />
            <View style={styles.giftBody}>
              <View style={styles.ribbonV} />
              <View style={styles.ribbonH} />
            </View>
            <View style={styles.bowL} />
            <View style={styles.bowR} />
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  // ── Back to School card ────────────────────────────────────────────────
  if (design === 'school') {
    return (
      <Animated.View
        ref={containerRef as any}
        {...{ onMouseEnter: handleMouseEnter, onMouseLeave: handleMouseLeave } as any}
        style={[styles.card, cardStyle]}
      >
        <TouchableOpacity
          activeOpacity={0.95}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          onPress={handlePress}
          disabled={!action}
          style={styles.cardInner}
        >
          <View style={styles.textSide}>
            <View style={styles.campaignPill}>
              <Text style={styles.campaignPillText}>🎒 BACK TO SCHOOL</Text>
            </View>
            <Text style={styles.heroTitle}>{title ?? 'School\nMega-Sale'}</Text>
            <Text style={styles.heroSubtitle}>{subtitle ?? 'Up to 40% off on school essentials'}</Text>
            {action && (
              <Animated.View style={[styles.ctaBtn, ctaStyle]}>
                <Text style={styles.ctaBtnText}>Shop Now →</Text>
              </Animated.View>
            )}
          </View>
          <Animated.View style={[styles.illustrationWrap, floatStyle]}>
            <Text style={{ fontSize: 64 }}>✏️</Text>
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  // ── Summer Playhouse card ──────────────────────────────────────────────
  if (design === 'summer') {
    return (
      <Animated.View
        ref={containerRef as any}
        {...{ onMouseEnter: handleMouseEnter, onMouseLeave: handleMouseLeave } as any}
        style={[styles.card, cardStyle]}
      >
        <TouchableOpacity
          activeOpacity={0.95}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          onPress={handlePress}
          disabled={!action}
          style={styles.cardInner}
        >
          <View style={styles.textSide}>
            <View style={styles.campaignPill}>
              <Text style={styles.campaignPillText}>🌊 SUMMER PLAYHOUSE</Text>
            </View>
            <Text style={styles.heroTitle}>{title ?? 'Splash Into\nSummer Fun'}</Text>
            <Text style={styles.heroSubtitle}>{subtitle ?? 'Pool toys, floats & more'}</Text>
            {action && (
              <Animated.View style={[styles.ctaBtn, ctaStyle]}>
                <Text style={styles.ctaBtnText}>Explore Now →</Text>
              </Animated.View>
            )}
          </View>
          <Animated.View style={[styles.illustrationWrap, floatStyle]}>
            <Text style={{ fontSize: 64 }}>🏊</Text>
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  // ── Generic campaign card ──────────────────────────────────────────────
  return (
    <Animated.View
      ref={containerRef as any}
      {...{ onMouseEnter: handleMouseEnter, onMouseLeave: handleMouseLeave } as any}
      style={[styles.card, cardStyle]}
    >
      <TouchableOpacity
        activeOpacity={0.95}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={handlePress}
        disabled={!action}
        style={styles.cardInner}
      >
        <View style={[styles.textSide, { flex: 1 }]}>
          {title && <Text style={styles.heroTitle}>{title}</Text>}
          {subtitle && <Text style={styles.heroSubtitle}>{subtitle}</Text>}
          {action && (
            <Animated.View style={[styles.ctaBtn, ctaStyle]}>
              <Text style={styles.ctaBtnText}>Explore →</Text>
            </Animated.View>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 14,
    marginVertical: 8,
    minHeight: 160,
    overflow: 'hidden',
  },
  confettiLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '100%',
    overflow: 'hidden',
  },
  cardInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 18,
    minHeight: 160,
  },
  textSide: {
    flex: 1.3,
    justifyContent: 'center',
  },
  campaignPill: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 8,
  },
  campaignPillText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
    lineHeight: 26,
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    fontWeight: '500',
    lineHeight: 15,
    marginBottom: 14,
  },
  ctaBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  ctaBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.2,
  },

  // Illustration area
  illustrationWrap: {
    flex: 0.7,
    height: 130,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },

  // Gift box
  giftBody: {
    width: 62,
    height: 56,
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    overflow: 'hidden',
    position: 'relative',
  },
  giftCap: {
    width: 68,
    height: 14,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 3,
    marginBottom: -4,
  },
  ribbonV: { position: 'absolute', left: 27, width: 8, height: '100%', backgroundColor: '#F59E0B' },
  ribbonH: { position: 'absolute', top: 24, width: '100%', height: 8, backgroundColor: '#F59E0B' },
  bowL: { position: 'absolute', top: 14, left: 36, width: 14, height: 14, borderWidth: 3, borderColor: '#F59E0B', borderRadius: 7, transform: [{ rotate: '-45deg' }] },
  bowR: { position: 'absolute', top: 14, right: 36, width: 14, height: 14, borderWidth: 3, borderColor: '#F59E0B', borderRadius: 7, transform: [{ rotate: '45deg' }] },
});
