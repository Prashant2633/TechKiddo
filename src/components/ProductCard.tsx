import React, { useRef, useEffect } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Platform, findNodeHandle } from 'react-native';
import gsap from 'gsap';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
} from 'react-native-reanimated';
import { ProductItem } from '../types/sdui';
import { useCartStore } from '../store/useCartStore';
import { handleAction } from '../engine/ActionDispatcher';
import { useTrackRender } from '../utils/performance';

interface ProductCardProps {
  product: ProductItem;
  width?: number;
}

// ── Resolve local product assets ──────────────────────────────────────────────
const resolveImage = (url: string) => {
  const u = url.toLowerCase();
  if (u.includes('avocado'))                                           return require('../../assets/products/avocado.png');
  if (u.includes('almond-milk') || u.includes('almond_milk'))         return require('../../assets/products/almond-milk.png');
  if (u.includes('chips') || u.includes('lays'))                      return require('../../assets/products/chips.png');
  if (u.includes('baby-food') || u.includes('baby_food') || u.includes('gerber')) return require('../../assets/products/baby-food.png');
  return { uri: url };
};

// ── Soft tile background per product ─────────────────────────────────────────
const imageTileBg = (name: string, id: string): string => {
  const n = name.toLowerCase();
  if (n.includes('avocado'))                         return '#DCFCE7';
  if (n.includes('milk'))                            return '#DBEAFE';
  if (n.includes('chips') || n.includes('lays'))     return '#FEF9C3';
  if (n.includes('baby') || n.includes('gerber'))    return '#FCE7F3';
  const palette = ['#F5F3FF', '#FFF7ED', '#F0FDF4', '#EFF6FF', '#FFF1F2', '#ECFDF5'];
  const hash    = id.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return palette[hash % palette.length];
};

// ─────────────────────────────────────────────────────────────────────────────
const ProductCardComponent: React.FC<ProductCardProps> = ({ product, width = 160 }) => {
  const { id, name, imageUrl, price, originalPrice, discountPercentage, rating, reviewsCount, badge } = product;

  // Isolated render tracking — only re-renders when THIS product's cart qty changes
  useTrackRender(id, `ProductCard:${name}`);
  const quantity = useCartStore((s) => s.cart[id] ?? 0);

  const scale = useSharedValue(1);
  const cardStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const cardRef = useRef<View>(null);

  const getDOMNode = (ref: React.RefObject<any>) => {
    if (!ref.current) return null;
    if (Platform.OS !== 'web') return null;
    try {
      return findNodeHandle(ref.current) as any;
    } catch (e) {
      return ref.current;
    }
  };

  // Entrance stagger effect on mount
  useEffect(() => {
    const node = getDOMNode(cardRef);
    if (node) {
      gsap.fromTo(
        node,
        { opacity: 0, y: 15, scale: 0.95 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.5,
          ease: 'power2.out',
          delay: 0.05 + Math.random() * 0.12,
        }
      );
    }
  }, [id]);

  const handleMouseEnter = () => {
    const node = getDOMNode(cardRef);
    if (node) {
      gsap.to(node, {
        scale: 1.025,
        borderColor: '#1A9E3F',
        boxShadow: '0 8px 24px rgba(26, 158, 63, 0.15)',
        y: -4,
        duration: 0.25,
        ease: 'power2.out',
      });
    }
  };

  const handleMouseLeave = () => {
    const node = getDOMNode(cardRef);
    if (node) {
      gsap.to(node, {
        scale: 1,
        borderColor: '#EFEFEF',
        boxShadow: 'none',
        y: 0,
        duration: 0.25,
        ease: 'power2.out',
      });
    }
  };

  const onPressIn  = () => { scale.value = withSpring(0.97); };
  const onPressOut = () => { scale.value = withSpring(1); };

  const handleProductPress = () =>
    handleAction({ type: 'OPEN_PRODUCT', payload: { productId: id } });

  const handleAdd = () =>
    handleAction({ type: 'ADD_TO_CART', payload: { id } });

  const handleRemove = () =>
    handleAction({ type: 'REMOVE_FROM_CART', payload: { id } });

  const hasDiscount = originalPrice != null && originalPrice > price;

  return (
    <Animated.View
      ref={cardRef as any}
      {...{ onMouseEnter: handleMouseEnter, onMouseLeave: handleMouseLeave } as any}
      style={[styles.card, { width }, cardStyle]}
    >
      {/* ── Tappable product image → opens ProductDetailModal ─────────── */}
      <TouchableOpacity
        activeOpacity={0.92}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={handleProductPress}
        style={[styles.imageTile, { backgroundColor: imageTileBg(name, id) }]}
      >
        <Image
          source={resolveImage(imageUrl)}
          style={styles.image as any}
          resizeMode="contain"
        />

        {/* Discount badge — top right */}
        {hasDiscount && discountPercentage && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountBadgeText}>{discountPercentage}% OFF</Text>
          </View>
        )}

        {/* Product badge — top left */}
        {badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* ── Info ───────────────────────────────────────────────────────── */}
      <View style={styles.info}>
        {/* Rating */}
        <View style={styles.ratingRow}>
          <Text style={styles.star}>★</Text>
          <Text style={styles.ratingVal}>{rating}</Text>
          {reviewsCount !== undefined && (
            <Text style={styles.reviewCount}>({reviewsCount})</Text>
          )}
        </View>

        {/* Name — tappable */}
        <TouchableOpacity activeOpacity={0.8} onPress={handleProductPress}>
          <Text numberOfLines={2} style={styles.name}>{name}</Text>
        </TouchableOpacity>

        {/* Price */}
        <View style={styles.priceRow}>
          <Text style={styles.price}>₹{price}</Text>
          {hasDiscount && (
            <Text style={styles.originalPrice}>₹{originalPrice}</Text>
          )}
        </View>

        {/* ADD / Stepper — Blinkit green */}
        <View style={styles.ctaWrap}>
          {quantity === 0 ? (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleAdd}
              style={styles.addBtn}
            >
              <Text style={styles.addBtnText}>ADD</Text>
              <Text style={styles.addBtnPlus}>+</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.stepper}>
              <TouchableOpacity onPress={handleRemove} style={styles.stepBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Text style={styles.stepBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.stepQty}>{quantity}</Text>
              <TouchableOpacity onPress={handleAdd} style={styles.stepBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Text style={styles.stepBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Animated.View>
  );
};

// Strict memo — cart qty read inside via Zustand selector, won't re-render from parent
export const ProductCard = React.memo(ProductCardComponent, (prev, next) =>
  prev.product.id === next.product.id && prev.width === next.width
);

// ─── Styles ───────────────────────────────────────────────────────────────────
export const CARD_GREEN = '#1A9E3F'; // Blinkit-standard add-to-cart green

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginRight: 10,
    marginBottom: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EFEFEF',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
      android: { elevation: 2 },
      default: {},
    }),
  },

  imageTile: {
    height: 120,
    margin: 6,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  image: { width: '82%', height: '82%' },

  discountBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#E8435A',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  discountBadgeText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '800',
  },
  badge: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: '#1A9E3F',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '800',
  },

  info: {
    paddingHorizontal: 8,
    paddingBottom: 8,
  },

  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  star: { fontSize: 10, color: '#F59E0B', marginRight: 2 },
  ratingVal: { fontSize: 10, fontWeight: '700', color: '#1C1C1C' },
  reviewCount: { fontSize: 9, color: '#888', marginLeft: 2 },

  name: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1C1C1C',
    lineHeight: 16,
    minHeight: 32,
    marginBottom: 4,
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginBottom: 8,
  },
  price: { fontSize: 14, fontWeight: '800', color: '#1C1C1C' },
  originalPrice: { fontSize: 10, color: '#AAAAAA', textDecorationLine: 'line-through' },

  // CTA
  ctaWrap: { width: '100%', height: 32 },

  addBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CARD_GREEN,
    borderRadius: 8,
    gap: 4,
    height: '100%',
  },
  addBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  addBtnPlus: { color: '#FFFFFF', fontSize: 16, fontWeight: '900', lineHeight: 18 },

  stepper: {
    flex: 1,
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: CARD_GREEN,
    borderRadius: 8,
    paddingHorizontal: 4,
  },
  stepBtn: {
    width: 26,
    height: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepBtnText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800', lineHeight: 22 },
  stepQty: { color: '#FFFFFF', fontSize: 13, fontWeight: '800', minWidth: 16, textAlign: 'center' },
});
