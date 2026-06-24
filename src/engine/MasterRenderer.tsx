import React, { createContext, useState, useMemo } from 'react';
import { Platform } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { BlockRenderer } from './BlockRenderer';
import { SDUIBlock } from '../types/sdui';
import { useTrackRender } from '../utils/performance';
import { useCampaignStore } from '../store/useCampaignStore';

import { useUIStore } from '../store/useUIStore';

// Context interface to control main vertical list scrolling during horizontal gestures
export const MasterScrollContext = createContext<{ setScrollEnabled: (enabled: boolean) => void }>({
  setScrollEnabled: () => {},
});

interface MasterRendererProps {
  blocks: SDUIBlock[];
  onScroll?: any;
  paddingTop?: number;
}

// Map a product's name/ID to its category ID
const getProductCategory = (product: any): string => {
  const name  = (product.name || '').toLowerCase();
  const idNum = parseInt((product.id || '').replace('prod_', ''), 10) || 0;

  if (name.includes('avocado') || name.includes('banana') || name.includes('apple') || name.includes('grape') || name.includes('orange') || name.includes('fruit')) return 'cat_fruits';
  if (name.includes('milk') || name.includes('curd') || name.includes('cheese') || name.includes('yogurt') || name.includes('butter') || name.includes('paneer') || name.includes('dairy')) return 'cat_milk';
  if (name.includes('chips') || name.includes('lays') || name.includes('cookies') || name.includes('popcorn') || name.includes('snacks') || name.includes('nachos')) return 'cat_snacks';
  if (name.includes('baby') || name.includes('gerber') || name.includes('infant')) return 'cat_baby';

  if (idNum >= 5  && idNum <= 10) return name.includes('bag') ? 'cat_school' : 'cat_writing';
  if (idNum >= 11 && idNum <= 20) return 'cat_pool';
  return 'cat_staples';
};

export const MasterRenderer: React.FC<MasterRendererProps> = ({ blocks, onScroll, paddingTop = 0 }) => {
  useTrackRender('homepage_master', 'Homepage');

  const [scrollEnabled, setScrollEnabled] = useState(true);
  const selectedCategoryId = useCampaignStore((s) => s.selectedCategoryId);
  const sortBy             = useUIStore((s) => s.sortBy);
  const maxPrice           = useUIStore((s) => s.maxPrice);

  // Dynamically filter blocks based on the selected category, price range, and sorting order
  const filteredBlocks = useMemo(() => {
    return blocks
      .map((block) => {
        if (
          block.type === 'PRODUCT_GRID_2X2' ||
          block.type === 'DYNAMIC_COLLECTION' ||
          block.type === 'DEAL_TIMER'
        ) {
          let items = block.items || [];

          // 1. Filter by category
          if (selectedCategoryId) {
            items = items.filter((item) => getProductCategory(item) === selectedCategoryId);
          }

          // 2. Filter by max price
          if (maxPrice !== null) {
            items = items.filter((item) => item.price <= maxPrice);
          }

          // 3. Sort items
          if (sortBy !== 'default') {
            items = [...items]; // Clone array to avoid mutating read-only SDUI source payload
            if (sortBy === 'price_asc') {
              items.sort((a, b) => a.price - b.price);
            } else if (sortBy === 'price_desc') {
              items.sort((a, b) => b.price - a.price);
            } else if (sortBy === 'rating') {
              items.sort((a, b) => b.rating - a.rating);
            }
          }

          return { ...block, items };
        }
        return block;
      })
      .filter((block) => {
        if (
          block.type === 'PRODUCT_GRID_2X2' ||
          block.type === 'DYNAMIC_COLLECTION' ||
          block.type === 'DEAL_TIMER'
        ) {
          return (block.items || []).length > 0;
        }
        return true;
      });
  }, [blocks, selectedCategoryId, sortBy, maxPrice]);

  return (
    <MasterScrollContext.Provider value={{ setScrollEnabled }}>
      <FlashList
        data={filteredBlocks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <BlockRenderer block={item} />}
        scrollEnabled={scrollEnabled}
        removeClippedSubviews={true}
        showsVerticalScrollIndicator={false}
        // Only pass the Reanimated scroll handler on native — FlashList web
        // uses a different internal scroll model that is incompatible with it.
        onScroll={Platform.OS !== 'web' ? onScroll : undefined}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingTop }}
      />
    </MasterScrollContext.Provider>
  );
};
