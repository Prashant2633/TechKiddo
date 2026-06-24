import React from 'react';
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { BrandItem } from '../types/sdui';
import { useTheme } from '../engine/ThemeContext';
import { handleAction } from '../engine/ActionDispatcher';
import { useTrackRender } from '../utils/performance';

interface FeaturedBrandProps {
  block: {
    id: string;
    title: string;
    items: BrandItem[];
  };
}

export const FeaturedBrand: React.FC<FeaturedBrandProps> = React.memo(({ block }) => {
  const { id, title, items } = block;
  useTrackRender(id, 'FeaturedBrand');

  const { theme } = useTheme();

  const handleBrandPress = (brand: BrandItem) => {
    if (brand.action) {
      handleAction(brand.action);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {items.map((brand) => (
          <TouchableOpacity
            key={brand.id}
            activeOpacity={0.9}
            onPress={() => handleBrandPress(brand)}
            style={[styles.card, { borderRadius: theme.borderRadius }]}
          >
            <Image source={{ uri: brand.imageUrl }} style={styles.bannerImage} resizeMode="cover" />
            <View style={styles.cardInfo}>
              <View style={[styles.logoContainer, { borderRadius: theme.borderRadius / 2 }]}>
                <Image source={{ uri: brand.logoUrl }} style={styles.logoImage} />
              </View>
              <View style={styles.textContainer}>
                <Text style={styles.brandName}>{brand.name}</Text>
                <Text style={[styles.discountText, { color: theme.primary }]}>{brand.discountText}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    paddingHorizontal: 16,
    marginBottom: 12,
    letterSpacing: -0.2,
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  card: {
    width: 200,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 4,
    marginBottom: 4,
  },
  bannerImage: {
    height: 100,
    width: '100%',
  },
  cardInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    gap: 8,
  },
  logoContainer: {
    width: 32,
    height: 32,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  logoImage: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  textContainer: {
    flex: 1,
  },
  brandName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  discountText: {
    fontSize: 10,
    fontWeight: '800',
    marginTop: 1,
  },
});
