import React, { useContext } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { ProductItem } from '../types/sdui';
import { ProductCard } from './ProductCard';
import { useTheme } from '../engine/ThemeContext';
import { useTrackRender } from '../utils/performance';
import { MasterScrollContext } from '../engine/MasterRenderer';

interface DynamicCollectionProps {
  block: {
    id: string;
    title: string;
    themeLabel?: string;
    items: ProductItem[];
  };
}

export const DynamicCollection: React.FC<DynamicCollectionProps> = React.memo(({ block }) => {
  const { id, title, themeLabel, items } = block;
  useTrackRender(id, 'DynamicCollection');

  const { theme } = useTheme();
  const scrollControl = useContext(MasterScrollContext);

  if (items.length === 0) return null;

  return (
    <View style={styles.container}>
      {/* Section header — Blinkit style */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <View style={styles.sectionHeaderRight}>
          {themeLabel && (
            <View style={[styles.labelChip, { backgroundColor: theme.primary + '18' }]}>
              <Text style={[styles.labelText, { color: theme.primary }]}>{themeLabel}</Text>
            </View>
          )}
          <TouchableOpacity activeOpacity={0.7}>
            <Text style={[styles.seeAll, { color: theme.primary }]}>See All →</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        horizontal
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ProductCard product={item} width={155} />}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        snapToInterval={165}
        decelerationRate="fast"
        onScrollBeginDrag={() => scrollControl.setScrollEnabled(false)}
        onScrollEndDrag={() => scrollControl.setScrollEnabled(true)}
        onMomentumScrollEnd={() => scrollControl.setScrollEnabled(true)}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1C1C1C',
    letterSpacing: -0.2,
    flex: 1,
  },
  sectionHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  labelChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  labelText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  seeAll: {
    fontSize: 12,
    fontWeight: '700',
  },
  listContent: {
    paddingLeft: 14,
    paddingRight: 8,
  },
});
