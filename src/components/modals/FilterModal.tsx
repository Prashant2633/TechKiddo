import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView, Dimensions, Platform,
} from 'react-native';
import { useUIStore } from '../../store/useUIStore';

const { height: SCREEN_H } = Dimensions.get('window');

const SORT_OPTIONS: { label: string; value: 'default' | 'price_asc' | 'price_desc' | 'rating' }[] = [
  { label: 'Default',             value: 'default' },
  { label: 'Price: Low to High',  value: 'price_asc' },
  { label: 'Price: High to Low',  value: 'price_desc' },
  { label: 'Top Rated',           value: 'rating' },
];

const PRICE_OPTIONS: { label: string; value: number | null }[] = [
  { label: '₹50',  value: 50 },
  { label: '₹100', value: 100 },
  { label: '₹200', value: 200 },
  { label: 'Any',  value: null },
];

export const FilterModal: React.FC = () => {
  const filterVisible = useUIStore((s) => s.filterVisible);
  const closeFilter   = useUIStore((s) => s.closeFilter);
  const sortBy        = useUIStore((s) => s.sortBy);
  const maxPrice      = useUIStore((s) => s.maxPrice);
  const setSortBy     = useUIStore((s) => s.setSortBy);
  const setMaxPrice   = useUIStore((s) => s.setMaxPrice);

  const handleReset = () => {
    setSortBy('default');
    setMaxPrice(null);
  };

  return (
    <Modal
      visible={filterVisible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={closeFilter}
    >
      <View style={styles.modalRoot}>
        {/* Backdrop */}
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={closeFilter}>
          <View style={styles.backdrop} />
        </TouchableOpacity>

        <View style={styles.panel}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.handle} />
            <View style={styles.headerRow}>
              <Text style={styles.title}>Sort & Filter</Text>
              <TouchableOpacity onPress={handleReset}>
                <Text style={styles.resetText}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={closeFilter} style={styles.closeBtn}>
                <Text style={styles.closeBtnText}>✕</Text>
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
            {/* Sort By */}
            <Text style={styles.sectionLabel}>Sort By</Text>
            <View style={styles.optionsGrid}>
              {SORT_OPTIONS.map((opt) => {
                const active = sortBy === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.value}
                    activeOpacity={0.75}
                    onPress={() => setSortBy(opt.value)}
                    style={[styles.optionPill, active && styles.optionPillActive]}
                  >
                    <Text style={[styles.optionText, active && styles.optionTextActive]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Max Price */}
            <Text style={styles.sectionLabel}>Max Price</Text>
            <View style={styles.optionsGrid}>
              {PRICE_OPTIONS.map((opt) => {
                const active = maxPrice === opt.value;
                return (
                  <TouchableOpacity
                    key={String(opt.value)}
                    activeOpacity={0.75}
                    onPress={() => setMaxPrice(opt.value)}
                    style={[styles.optionPill, active && styles.optionPillActive]}
                  >
                    <Text style={[styles.optionText, active && styles.optionTextActive]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          {/* Apply button */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.applyBtn} activeOpacity={0.85} onPress={closeFilter}>
              <Text style={styles.applyBtnText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  panel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: SCREEN_H * 0.62,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.1, shadowRadius: 12 },
      android: { elevation: 16 },
      default: {},
    }),
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 8,
  },
  header: { marginBottom: 20 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 18, fontWeight: '800', color: '#1C1C1C', flex: 1 },
  resetText: { fontSize: 13, color: '#E8435A', fontWeight: '700', marginRight: 12 },
  closeBtn: {
    backgroundColor: '#F1F5F9',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtnText: { fontSize: 13, color: '#555', fontWeight: '700' },

  sectionLabel: { fontSize: 15, fontWeight: '800', color: '#1C1C1C', marginBottom: 10, marginTop: 4 },
  optionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  optionPill: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    backgroundColor: '#F8F8F8',
  },
  optionPillActive: {
    backgroundColor: '#1A9E3F',
    borderColor: '#1A9E3F',
  },
  optionText: { fontSize: 13, fontWeight: '600', color: '#555' },
  optionTextActive: { color: '#FFFFFF' },

  footer: {
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  applyBtn: {
    backgroundColor: '#1A9E3F',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  applyBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
});
