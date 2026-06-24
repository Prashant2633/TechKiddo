import React, { useEffect, useRef } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { CategoryItem } from '../types/sdui';
import { useTheme } from '../engine/ThemeContext';
import { useTrackRender } from '../utils/performance';
import { useCampaignStore } from '../store/useCampaignStore';
import gsap from 'gsap';

interface CategoryStripProps {
  block: {
    id: string;
    items: CategoryItem[];
  };
}

// Each category gets a unique emoji and pastel color
const CATEGORY_STYLE: Record<string, { emoji: string; bg: string; activeBg: string; text: string }> = {
  cat_fruits:  { emoji: '🥑', bg: '#F0FDF4', activeBg: '#15803D', text: '#15803D' },
  cat_snacks:  { emoji: '🍿', bg: '#FFFBEB', activeBg: '#B45309', text: '#B45309' },
  cat_baby:    { emoji: '🍼', bg: '#FFF1F2', activeBg: '#BE185D', text: '#BE185D' },
  cat_milk:    { emoji: '🥛', bg: '#EFF6FF', activeBg: '#1D4ED8', text: '#1D4ED8' },
  cat_staples: { emoji: '🌾', bg: '#FFFBEB', activeBg: '#92400E', text: '#92400E' },
  cat_school:  { emoji: '🎒', bg: '#F5F3FF', activeBg: '#6D28D9', text: '#6D28D9' },
  cat_writing: { emoji: '✏️', bg: '#FFF7ED', activeBg: '#C2410C', text: '#C2410C' },
  cat_pool:    { emoji: '🏊', bg: '#E0F2FE', activeBg: '#0369A1', text: '#0369A1' },
};

const getStyle = (id: string) =>
  CATEGORY_STYLE[id] ?? { emoji: '📦', bg: '#F1F5F9', activeBg: '#475569', text: '#475569' };

export const CategoryStrip: React.FC<CategoryStripProps> = React.memo(({ block }) => {
  const { id, items } = block;
  useTrackRender(id, 'CategoryStrip');

  const { theme } = useTheme();
  const selectedCategoryId    = useCampaignStore((s) => s.selectedCategoryId);
  const setSelectedCategoryId = useCampaignStore((s) => s.setSelectedCategoryId);

  const containerRef = useRef<View>(null);

  useEffect(() => {
    if (Platform.OS === 'web' && containerRef.current) {
      const q = gsap.utils.selector(containerRef.current);
      gsap.fromTo(
        q('[role="button"]'),
        { scale: 0.8, opacity: 0, x: 20 },
        { scale: 1, opacity: 1, x: 0, duration: 0.5, stagger: 0.05, ease: 'back.out(1.5)', delay: 0.1 }
      );
    }
  }, [id]);

  const handlePillHover = (event: any, isEnter: boolean) => {
    if (Platform.OS === 'web') {
      gsap.to(event.currentTarget, {
        scale: isEnter ? 1.06 : 1.0,
        y: isEnter ? -2 : 0,
        boxShadow: isEnter ? '0 4px 10px rgba(0,0,0,0.06)' : 'none',
        duration: 0.25,
        ease: 'power2.out',
      });
    }
  };

  const handlePress = (catId: string) => {
    setSelectedCategoryId(selectedCategoryId === catId ? null : catId);
  };

  return (
    <View ref={containerRef} style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* "All" pill */}
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => setSelectedCategoryId(null)}
          {...{
            onMouseEnter: (e: any) => handlePillHover(e, true),
            onMouseLeave: (e: any) => handlePillHover(e, false),
          } as any}
          style={[
            styles.pill,
            !selectedCategoryId
              ? { backgroundColor: '#1C1C1C', borderColor: '#1C1C1C' }
              : { backgroundColor: '#F1F5F9', borderColor: '#E2E8F0' },
          ]}
        >
          <Text style={styles.pillEmoji}>🏠</Text>
          <Text style={[styles.pillText, { color: !selectedCategoryId ? '#FFFFFF' : '#1C1C1C' }]}>
            All
          </Text>
        </TouchableOpacity>

        {items.map((cat) => {
          const s        = getStyle(cat.id);
          const isActive = selectedCategoryId === cat.id;
          return (
            <TouchableOpacity
              key={cat.id}
              activeOpacity={0.75}
              onPress={() => handlePress(cat.id)}
              {...{
                onMouseEnter: (e: any) => handlePillHover(e, true),
                onMouseLeave: (e: any) => handlePillHover(e, false),
              } as any}
              style={[
                styles.pill,
                {
                  backgroundColor: isActive ? s.activeBg : s.bg,
                  borderColor:     isActive ? s.activeBg : '#E8E8E8',
                },
              ]}
            >
              <Text style={styles.pillEmoji}>{s.emoji}</Text>
              <Text style={[styles.pillText, { color: isActive ? '#FFFFFF' : s.text }]}>
                {cat.name}
              </Text>
              {cat.badge && (
                <View style={[styles.badge, { backgroundColor: isActive ? 'rgba(255,255,255,0.3)' : theme.primary }]}>
                  <Text style={styles.badgeText}>{cat.badge}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    marginBottom: 8,
  },
  scroll: {
    paddingHorizontal: 14,
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 22,
    borderWidth: 1.5,
    gap: 5,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 },
      android: { elevation: 1 },
      default: {},
    }),
  },
  pillEmoji: { fontSize: 14 },
  pillText: { fontSize: 12, fontWeight: '700', letterSpacing: 0.1 },
  badge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    marginLeft: 2,
  },
  badgeText: { color: '#FFFFFF', fontSize: 7, fontWeight: '900' },
});
