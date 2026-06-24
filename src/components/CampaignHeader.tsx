import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useTheme } from '../engine/ThemeContext';
import { useTrackRender } from '../utils/performance';
import gsap from 'gsap';

interface CampaignHeaderProps {
  block: {
    id: string;
    title: string;
    subtitle?: string;
    deliveryText?: string;
  };
}

export const CampaignHeader: React.FC<CampaignHeaderProps> = React.memo(({ block }) => {
  const { id, title, subtitle, deliveryText } = block;
  useTrackRender(id, 'CampaignHeader');

  const { theme } = useTheme();
  const containerRef = useRef<View>(null);

  useEffect(() => {
    if (Platform.OS === 'web' && containerRef.current) {
      gsap.fromTo(
        containerRef.current,
        { y: 15, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out' }
      );
    }
  }, [id]);

  return (
    <View ref={containerRef} style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.topRow}>
        <Text style={styles.title}>{title}</Text>
        {deliveryText && (
          <View style={[styles.deliveryChip, { backgroundColor: theme.primary }]}>
            <Text style={styles.deliveryText}>{deliveryText}</Text>
          </View>
        )}
      </View>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.4,
    flex: 1,
  },
  deliveryChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  deliveryText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  subtitle: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
    marginTop: 4,
    lineHeight: 16,
  },
});
