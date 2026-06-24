import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { ProductItem } from '../types/sdui';
import { ProductCard } from './ProductCard';
import { useTrackRender } from '../utils/performance';

interface ProductGrid2x2Props {
  block: {
    id: string;
    title: string;
    items: ProductItem[];
  };
}

const { width: screenWidth } = Dimensions.get('window');
const cardWidth = (screenWidth - 32 - 12) / 2; // Exact layout size with padding margins

export const ProductGrid2x2: React.FC<ProductGrid2x2Props> = React.memo(({ block }) => {
  const { id, title, items } = block;
  useTrackRender(id, 'ProductGrid2x2');

  // Slice to guarantee 2x2 (max 4 products)
  const displayItems = items.slice(0, 4);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      
      <View style={styles.grid}>
        {displayItems.map((item) => (
          <ProductCard
            key={item.id}
            product={item}
            width={cardWidth}
          />
        ))}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
    letterSpacing: -0.2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});
