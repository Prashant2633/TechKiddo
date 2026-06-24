import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Platform,
  Pressable,
  Image,
} from 'react-native';
import { useCartStore } from '../store/useCartStore';
import { mockProducts } from '../data/sduiPayload';
import { handleAction } from '../engine/ActionDispatcher';

interface CartDrawerProps {
  visible: boolean;
  onClose: () => void;
}

// Resolve local product image (same logic as ProductCard)
const resolveImage = (url: string) => {
  const u = url.toLowerCase();
  if (u.includes('avocado'))                                          return require('../../assets/products/avocado.png');
  if (u.includes('almond-milk') || u.includes('almond_milk'))        return require('../../assets/products/almond-milk.png');
  if (u.includes('chips') || u.includes('lays'))                     return require('../../assets/products/chips.png');
  if (u.includes('baby-food') || u.includes('baby_food') || u.includes('gerber')) return require('../../assets/products/baby-food.png');
  return { uri: url };
};

const imageTileBg = (name: string): string => {
  const n = name.toLowerCase();
  if (n.includes('avocado'))                        return '#DCFCE7';
  if (n.includes('milk'))                           return '#DBEAFE';
  if (n.includes('chips') || n.includes('lays'))    return '#FEF9C3';
  if (n.includes('baby') || n.includes('gerber'))   return '#FCE7F3';
  return '#F5F3FF';
};

export const CartDrawer: React.FC<CartDrawerProps> = ({ visible, onClose }) => {
  const cart       = useCartStore((s) => s.cart);
  const clearCart  = useCartStore((s) => s.clearCart);

  // Keep drawer mounted while animating out
  const [mounted, setMounted] = React.useState(false);

  // Slide-in animation
  const slideAnim = useRef(new Animated.Value(360)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, useNativeDriver: false, damping: 20, stiffness: 160 }),
        Animated.timing(fadeAnim,  { toValue: 1, duration: 200, useNativeDriver: false }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: 360, duration: 200, useNativeDriver: false }),
        Animated.timing(fadeAnim,  { toValue: 0,   duration: 180, useNativeDriver: false }),
      ]).start(() => setMounted(false)); // unmount after animation
    }
  }, [visible, slideAnim, fadeAnim]);

  // Build cart items list
  const cartEntries = Object.entries(cart)
    .map(([id, qty]) => {
      const product = mockProducts.find((p) => p.id === id);
      return product ? { product, qty } : null;
    })
    .filter(Boolean) as { product: typeof mockProducts[0]; qty: number }[];

  const subtotal  = cartEntries.reduce((acc, { product, qty }) => acc + product.price * qty, 0);
  const savings   = cartEntries.reduce((acc, { product, qty }) => {
    const saved = product.originalPrice ? (product.originalPrice - product.price) * qty : 0;
    return acc + saved;
  }, 0);
  const delivery  = subtotal >= 299 ? 0 : 25;
  const total     = subtotal + delivery;

  if (!mounted && !visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={visible ? 'auto' : 'none'}>
      {/* Dimmed backdrop */}
      <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      {/* Cart panel */}
      <Animated.View style={[styles.panel, { transform: [{ translateX: slideAnim }] }]}>
        {/* ── Header ─────────────────────────────────────────── */}
        <View style={styles.panelHeader}>
          <View>
            <Text style={styles.panelTitle}>My Cart</Text>
            {cartEntries.length > 0 && (
              <Text style={styles.panelSubtitle}>{cartEntries.length} item{cartEntries.length > 1 ? 's' : ''}</Text>
            )}
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* ── Delivery time bar ───────────────────────────────── */}
        {cartEntries.length > 0 && (
          <View style={styles.deliveryBar}>
            <Text style={styles.deliveryBarEmoji}>⚡</Text>
            <Text style={styles.deliveryBarText}>Delivery in <Text style={styles.deliveryBarBold}>10 minutes</Text></Text>
          </View>
        )}

        {/* ── Cart items ──────────────────────────────────────── */}
        {cartEntries.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🛒</Text>
            <Text style={styles.emptyTitle}>Your cart is empty</Text>
            <Text style={styles.emptySubtitle}>Add items from Trending Now or the Deals section</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={onClose}>
              <Text style={styles.emptyBtnText}>Browse Products</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <ScrollView
              style={styles.itemsList}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 16 }}
            >
              {cartEntries.map(({ product, qty }) => (
                <View key={product.id} style={styles.cartItem}>
                  {/* Product image tile */}
                  <View style={[styles.cartItemImg, { backgroundColor: imageTileBg(product.name) }]}>
                    <Image
                      source={resolveImage(product.imageUrl)}
                      style={styles.cartItemImgSrc as any}
                      resizeMode="contain"
                    />
                  </View>

                  {/* Name + price */}
                  <View style={styles.cartItemInfo}>
                    <Text numberOfLines={2} style={styles.cartItemName}>{product.name}</Text>
                    <View style={styles.cartItemPriceRow}>
                      <Text style={styles.cartItemPrice}>₹{product.price}</Text>
                      {product.originalPrice && (
                        <Text style={styles.cartItemOldPrice}>₹{product.originalPrice}</Text>
                      )}
                    </View>
                  </View>

                  {/* Stepper */}
                  <View style={styles.stepper}>
                    <TouchableOpacity
                      style={styles.stepBtn}
                      onPress={() => handleAction({ type: 'REMOVE_FROM_CART', payload: { id: product.id } })}
                    >
                      <Text style={styles.stepBtnText}>−</Text>
                    </TouchableOpacity>
                    <Text style={styles.stepQty}>{qty}</Text>
                    <TouchableOpacity
                      style={styles.stepBtn}
                      onPress={() => handleAction({ type: 'ADD_TO_CART', payload: { id: product.id } })}
                    >
                      <Text style={styles.stepBtnText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}

              {/* Savings banner */}
              {savings > 0 && (
                <View style={styles.savingsBanner}>
                  <Text style={styles.savingsEmoji}>🎉</Text>
                  <Text style={styles.savingsText}>
                    You're saving <Text style={styles.savingsBold}>₹{savings}</Text> on this order!
                  </Text>
                </View>
              )}

              {/* Bill summary */}
              <View style={styles.billCard}>
                <Text style={styles.billTitle}>Bill Summary</Text>
                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Subtotal</Text>
                  <Text style={styles.billValue}>₹{subtotal}</Text>
                </View>
                {savings > 0 && (
                  <View style={styles.billRow}>
                    <Text style={[styles.billLabel, { color: '#16A34A' }]}>Discount</Text>
                    <Text style={[styles.billValue, { color: '#16A34A' }]}>−₹{savings}</Text>
                  </View>
                )}
                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Delivery fee</Text>
                  {delivery === 0 ? (
                    <View style={styles.freeChip}>
                      <Text style={styles.freeChipText}>FREE</Text>
                    </View>
                  ) : (
                    <Text style={styles.billValue}>₹{delivery}</Text>
                  )}
                </View>
                <View style={[styles.billRow, styles.billTotalRow]}>
                  <Text style={styles.billTotalLabel}>Total</Text>
                  <Text style={styles.billTotalValue}>₹{total}</Text>
                </View>
              </View>

              {delivery > 0 && (
                <View style={styles.freeDeliveryHint}>
                  <Text style={styles.freeDeliveryText}>
                    Add ₹{299 - subtotal} more for <Text style={styles.freeDeliveryBold}>FREE delivery</Text>
                  </Text>
                </View>
              )}
            </ScrollView>

            {/* ── Checkout CTA ────────────────────────────────── */}
            <View style={styles.checkoutFooter}>
              <View style={styles.checkoutTotal}>
                <Text style={styles.checkoutTotalLabel}>Total</Text>
                <Text style={styles.checkoutTotalValue}>₹{total}</Text>
              </View>
              <TouchableOpacity
                style={styles.checkoutBtn}
                activeOpacity={0.85}
                onPress={() => {
                  onClose();
                  // In a real app, navigate to checkout screen
                  setTimeout(() => {
                    clearCart();
                  }, 300);
                }}
              >
                <Text style={styles.checkoutBtnText}>Proceed to Checkout →</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  panel: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: 340,
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: -4, height: 0 }, shadowOpacity: 0.12, shadowRadius: 20 },
      android: { elevation: 16 },
      default: { boxShadow: '-4px 0 20px rgba(0,0,0,0.12)' } as any,
    }),
  },

  // Header
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  panelTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  panelSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    fontSize: 14,
    color: '#475569',
    fontWeight: '700',
  },

  // Delivery bar
  deliveryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 6,
  },
  deliveryBarEmoji: { fontSize: 14 },
  deliveryBarText: { fontSize: 13, color: '#166534' },
  deliveryBarBold: { fontWeight: '800' },

  // Empty state
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingBottom: 40,
  },
  emptyEmoji: { fontSize: 52, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 6 },
  emptySubtitle: { fontSize: 13, color: '#64748B', textAlign: 'center', lineHeight: 18, marginBottom: 20 },
  emptyBtn: {
    backgroundColor: '#16A34A',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  emptyBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },

  // Items list
  itemsList: { flex: 1 },

  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
    gap: 12,
  },
  cartItemImg: {
    width: 60,
    height: 60,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 6,
    flexShrink: 0,
  },
  cartItemImgSrc: { width: '100%', height: '100%' },
  cartItemInfo: { flex: 1 },
  cartItemName: { fontSize: 13, fontWeight: '600', color: '#1E293B', lineHeight: 18 },
  cartItemPriceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 5, marginTop: 3 },
  cartItemPrice: { fontSize: 14, fontWeight: '800', color: '#0F172A' },
  cartItemOldPrice: { fontSize: 11, color: '#94A3B8', textDecorationLine: 'line-through' },

  // Stepper
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16A34A',
    borderRadius: 20,
    paddingHorizontal: 2,
    height: 32,
  },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepBtnText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800', lineHeight: 22 },
  stepQty: { color: '#FFFFFF', fontSize: 13, fontWeight: '800', minWidth: 20, textAlign: 'center' },

  // Savings
  savingsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 8,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  savingsEmoji: { fontSize: 16 },
  savingsText: { fontSize: 12, color: '#166534', flex: 1 },
  savingsBold: { fontWeight: '800' },

  // Bill card
  billCard: {
    margin: 16,
    marginTop: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  billTitle: { fontSize: 13, fontWeight: '800', color: '#0F172A', marginBottom: 10 },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  billLabel: { fontSize: 13, color: '#64748B' },
  billValue: { fontSize: 13, fontWeight: '600', color: '#0F172A' },
  freeChip: { backgroundColor: '#DCFCE7', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  freeChipText: { color: '#16A34A', fontSize: 10, fontWeight: '800' },
  billTotalRow: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 8,
    marginTop: 2,
    marginBottom: 0,
  },
  billTotalLabel: { fontSize: 14, fontWeight: '800', color: '#0F172A' },
  billTotalValue: { fontSize: 14, fontWeight: '800', color: '#0F172A' },

  // Free delivery hint
  freeDeliveryHint: {
    marginHorizontal: 16,
    marginBottom: 8,
    backgroundColor: '#FEF9C3',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  freeDeliveryText: { fontSize: 12, color: '#713F12', textAlign: 'center' },
  freeDeliveryBold: { fontWeight: '800' },

  // Checkout footer
  checkoutFooter: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    backgroundColor: '#FFFFFF',
  },
  checkoutTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  checkoutTotalLabel: { fontSize: 13, color: '#64748B', fontWeight: '600' },
  checkoutTotalValue: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
  checkoutBtn: {
    backgroundColor: '#16A34A',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#16A34A', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
      android: { elevation: 4 },
      default: {},
    }),
  },
  checkoutBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
