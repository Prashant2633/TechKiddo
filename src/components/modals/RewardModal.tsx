import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal, Animated, Dimensions, Platform,
} from 'react-native';
import { useUIStore } from '../../store/useUIStore';

const { width: SCREEN_W } = Dimensions.get('window');

export const RewardModal: React.FC = () => {
  const rewardVisible   = useUIStore((s) => s.rewardVisible);
  const closeReward     = useUIStore((s) => s.closeReward);
  const couponCode      = useUIStore((s) => s.rewardCouponCode) ?? 'MYSTERY50';

  const [copied, setCopied] = useState(false);

  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (rewardVisible) {
      setCopied(false);
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: false, damping: 18, stiffness: 180 }),
        Animated.timing(fadeAnim,  { toValue: 1, duration: 220, useNativeDriver: false }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(scaleAnim, { toValue: 0.8, duration: 180, useNativeDriver: false }),
        Animated.timing(fadeAnim,  { toValue: 0, duration: 160, useNativeDriver: false }),
      ]).start();
    }
  }, [rewardVisible]);

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <Modal
      visible={rewardVisible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={closeReward}
    >
      <View style={styles.modalRoot}>
        {/* Backdrop */}
        <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
          <TouchableOpacity style={StyleSheet.absoluteFill} onPress={closeReward} activeOpacity={1} />
        </Animated.View>

        {/* Card */}
        <Animated.View
          style={[
            styles.card,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* Confetti decoration row */}
          <Text style={styles.confettiRow}>🎉  🎊  ✨  🎁  ✨  🎊  🎉</Text>

          {/* Gift emoji */}
          <Text style={styles.giftEmoji}>🎁</Text>

          {/* Title */}
          <Text style={styles.title}>Mystery Gift Unlocked!</Text>
          <Text style={styles.subtitle}>Your exclusive reward coupon is ready to use</Text>

          {/* Coupon code box */}
          <TouchableOpacity activeOpacity={0.8} onPress={handleCopy} style={styles.couponBox}>
            <Text style={styles.couponCode}>{couponCode}</Text>
            <View style={styles.copyChip}>
              <Text style={styles.copyChipText}>{copied ? '✓ Copied!' : 'Tap to copy'}</Text>
            </View>
          </TouchableOpacity>

          {/* Savings info */}
          <View style={styles.savingsRow}>
            <Text style={styles.savingsText}>💰 Save up to </Text>
            <Text style={styles.savingsAmount}>₹150</Text>
            <Text style={styles.savingsText}> on your next order</Text>
          </View>

          {/* Validity */}
          <Text style={styles.validity}>Valid on orders above ₹499 · Expires in 24 hours</Text>

          {/* CTA */}
          <TouchableOpacity style={styles.useBtn} activeOpacity={0.85} onPress={closeReward}>
            <Text style={styles.useBtnText}>Use This Coupon ⚡</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={closeReward} style={styles.laterBtn}>
            <Text style={styles.laterBtnText}>Maybe Later</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  card: {
    width: Math.min(SCREEN_W - 48, 340),
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.2, shadowRadius: 24 },
      android: { elevation: 20 },
      default: {},
    }),
  },
  confettiRow: { fontSize: 16, marginBottom: 8, letterSpacing: 2 },
  giftEmoji: { fontSize: 52, marginBottom: 10 },
  title: { fontSize: 22, fontWeight: '900', color: '#1C1C1C', textAlign: 'center', marginBottom: 6 },
  subtitle: { fontSize: 13, color: '#666', textAlign: 'center', marginBottom: 20, lineHeight: 18 },

  couponBox: {
    width: '100%',
    backgroundColor: '#FFFBEB',
    borderWidth: 2,
    borderColor: '#FDE68A',
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 14,
  },
  couponCode: { fontSize: 26, fontWeight: '900', color: '#D97706', letterSpacing: 3 },
  copyChip: {
    marginTop: 6,
    backgroundColor: '#FEF9C3',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  copyChipText: { fontSize: 11, color: '#92400E', fontWeight: '700' },

  savingsRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 6 },
  savingsText: { fontSize: 13, color: '#555' },
  savingsAmount: { fontSize: 15, fontWeight: '900', color: '#1A9E3F' },

  validity: { fontSize: 11, color: '#AAA', marginBottom: 20, textAlign: 'center' },

  useBtn: {
    width: '100%',
    backgroundColor: '#1A9E3F',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  useBtnText: { color: '#FFF', fontSize: 15, fontWeight: '800' },

  laterBtn: { paddingVertical: 6 },
  laterBtnText: { fontSize: 13, color: '#AAA', fontWeight: '600' },
});
