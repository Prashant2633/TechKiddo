import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Image,
  Modal,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import { useUIStore } from '../../store/useUIStore';
import { useCartStore } from '../../store/useCartStore';
import { handleAction } from '../../engine/ActionDispatcher';
import { mockProducts } from '../../data/sduiPayload';

const { height: SCREEN_H, width: SCREEN_W } = Dimensions.get('window');

// ── Helpers ───────────────────────────────────────────────────────────────────
const resolveImage = (url: string) => {
  const u = url.toLowerCase();
  if (u.includes('avocado'))                                            return require('../../../assets/products/avocado.png');
  if (u.includes('almond-milk') || u.includes('almond_milk'))          return require('../../../assets/products/almond-milk.png');
  if (u.includes('chips') || u.includes('lays'))                       return require('../../../assets/products/chips.png');
  if (u.includes('baby-food') || u.includes('baby_food') || u.includes('gerber')) return require('../../../assets/products/baby-food.png');
  return { uri: url };
};

const imageBg = (name: string) => {
  const n = name.toLowerCase();
  if (n.includes('avocado'))                        return '#DCFCE7';
  if (n.includes('milk'))                           return '#DBEAFE';
  if (n.includes('chips') || n.includes('lays'))    return '#FEF9C3';
  if (n.includes('baby') || n.includes('gerber'))   return '#FCE7F3';
  return '#F5F3FF';
};

const getCategory = (name: string, id: string) => {
  const n = name.toLowerCase();
  if (n.includes('avocado'))                        return 'cat_fruits';
  if (n.includes('milk'))                           return 'cat_milk';
  if (n.includes('chips') || n.includes('lays'))    return 'cat_snacks';
  if (n.includes('baby') || n.includes('gerber'))   return 'cat_baby';
  const idNum = parseInt(id.replace('prod_', ''), 10);
  if (idNum >= 5  && idNum <= 10) return 'cat_school';
  if (idNum >= 11 && idNum <= 20) return 'cat_pool';
  return 'cat_staples';
};

// ── Stars renderer ────────────────────────────────────────────────────────────
const Stars: React.FC<{ rating: number }> = ({ rating }) => {
  const full  = Math.floor(rating);
  const stars = Array.from({ length: 5 }, (_, i) => i < full ? '★' : '☆');
  return <Text style={{ color: '#F59E0B', fontSize: 12 }}>{stars.join('')}</Text>;
};

// ── Compact related product card ──────────────────────────────────────────────
const RelatedCard: React.FC<{ productId: string; onPress: () => void }> = ({ productId, onPress }) => {
  const p = mockProducts.find((x) => x.id === productId);
  if (!p) return null;
  const qty = useCartStore((s) => s.cart[p.id] ?? 0);

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={relatedStyles.card}>
      <View style={[relatedStyles.tile, { backgroundColor: imageBg(p.name) }]}>
        <Image source={resolveImage(p.imageUrl)} style={relatedStyles.img as any} resizeMode="contain" />
      </View>
      <Text numberOfLines={2} style={relatedStyles.name}>{p.name}</Text>
      <Text style={relatedStyles.price}>₹{p.price}</Text>
      <TouchableOpacity
        style={relatedStyles.addBtn}
        onPress={() => handleAction({ type: qty === 0 ? 'ADD_TO_CART' : 'ADD_TO_CART', payload: { id: p.id } })}
      >
        <Text style={relatedStyles.addBtnTxt}>{qty === 0 ? 'ADD +' : `× ${qty}`}</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const relatedStyles = StyleSheet.create({
  card: { width: 120, backgroundColor: '#FFFFFF', borderRadius: 12, padding: 8, marginRight: 10, borderWidth: 1, borderColor: '#EFEFEF' },
  tile: { height: 80, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
  img: { width: '75%', height: '75%' },
  name: { fontSize: 11, fontWeight: '600', color: '#1C1C1C', lineHeight: 14, minHeight: 28, marginBottom: 3 },
  price: { fontSize: 12, fontWeight: '800', color: '#1C1C1C', marginBottom: 5 },
  addBtn: { backgroundColor: '#1A9E3F', borderRadius: 6, paddingVertical: 4, alignItems: 'center' },
  addBtnTxt: { color: '#FFF', fontSize: 10, fontWeight: '800' },
});

// ── Main ProductDetailModal ───────────────────────────────────────────────────
export const ProductDetailModal: React.FC = () => {
  const selectedProductId = useUIStore((s) => s.selectedProductId);
  const closeProduct      = useUIStore((s) => s.closeProduct);
  const openProduct       = useUIStore((s) => s.openProduct);

  const product = mockProducts.find((p) => p.id === selectedProductId) ?? null;
  const qty     = useCartStore((s) => (product ? (s.cart[product.id] ?? 0) : 0));

  const slideAnim  = useRef(new Animated.Value(SCREEN_H)).current;
  const fadeAnim   = useRef(new Animated.Value(0)).current;

  const visible = !!selectedProductId;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, useNativeDriver: false, damping: 22, stiffness: 160 }),
        Animated.timing(fadeAnim,  { toValue: 1, duration: 200, useNativeDriver: false }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: SCREEN_H, duration: 220, useNativeDriver: false }),
        Animated.timing(fadeAnim,  { toValue: 0, duration: 180, useNativeDriver: false }),
      ]).start();
    }
  }, [visible]);

  // Related products: same category, different id
  const related = product
    ? mockProducts
        .filter((p) => p.id !== product.id && getCategory(p.name, p.id) === getCategory(product.name, product.id))
        .slice(0, 8)
    : [];

  if (!visible && !product) return null;

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={closeProduct}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        {/* Backdrop */}
        <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
          <TouchableOpacity style={StyleSheet.absoluteFill} onPress={closeProduct} activeOpacity={1} />
        </Animated.View>

        {/* Panel */}
        <Animated.View style={[styles.panel, { transform: [{ translateY: slideAnim }] }]}>
          {product && (
            <>
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
                {/* Close button */}
                <TouchableOpacity onPress={closeProduct} style={styles.closeBtn}>
                  <Text style={styles.closeBtnText}>✕</Text>
                </TouchableOpacity>

                {/* Product image */}
                <View style={[styles.heroTile, { backgroundColor: imageBg(product.name) }]}>
                  <Image source={resolveImage(product.imageUrl)} style={styles.heroImg as any} resizeMode="contain" />
                  {product.discountPercentage && (
                    <View style={styles.heroBadge}>
                      <Text style={styles.heroBadgeText}>{product.discountPercentage}% OFF</Text>
                    </View>
                  )}
                </View>

                <View style={styles.body}>
                  {/* Brand chip */}
                  {product.brand && (
                    <View style={styles.brandChip}>
                      <Text style={styles.brandText}>{product.brand}</Text>
                    </View>
                  )}

                  {/* Name */}
                  <Text style={styles.productName}>{product.name}</Text>

                  {/* Rating */}
                  <View style={styles.ratingRow}>
                    <Stars rating={product.rating} />
                    <Text style={styles.ratingVal}> {product.rating}</Text>
                    {product.reviewsCount && <Text style={styles.reviewCount}>({product.reviewsCount} reviews)</Text>}
                  </View>

                  {/* Price */}
                  <View style={styles.priceRow}>
                    <Text style={styles.price}>₹{product.price}</Text>
                    {product.originalPrice && (
                      <Text style={styles.originalPrice}>₹{product.originalPrice}</Text>
                    )}
                    {product.discountPercentage && (
                      <View style={styles.discountChip}>
                        <Text style={styles.discountChipText}>{product.discountPercentage}% off</Text>
                      </View>
                    )}
                  </View>

                  {/* Divider */}
                  <View style={styles.divider} />

                  {/* Description */}
                  <Text style={styles.sectionLabel}>About this product</Text>
                  <Text style={styles.description}>
                    {product.description ??
                      `${product.name} is a premium quality product carefully sourced for your little one's needs. Fresh, safe, and delivered in minutes to your doorstep.`}
                  </Text>

                  {/* Delivery info card */}
                  <View style={styles.deliveryCard}>
                    <View style={styles.deliveryRow}>
                      <Text style={styles.deliveryIcon}>⚡</Text>
                      <View>
                        <Text style={styles.deliveryTitle}>Express Delivery</Text>
                        <Text style={styles.deliverySub}>Delivered in 10 minutes</Text>
                      </View>
                    </View>
                    <View style={styles.deliveryRow}>
                      <Text style={styles.deliveryIcon}>↩</Text>
                      <View>
                        <Text style={styles.deliveryTitle}>Easy Returns</Text>
                        <Text style={styles.deliverySub}>Return within 7 days</Text>
                      </View>
                    </View>
                    <View style={styles.deliveryRow}>
                      <Text style={styles.deliveryIcon}>✓</Text>
                      <View>
                        <Text style={styles.deliveryTitle}>100% Authentic</Text>
                        <Text style={styles.deliverySub}>Verified product quality</Text>
                      </View>
                    </View>
                  </View>

                  {/* Related products */}
                  {related.length > 0 && (
                    <>
                      <View style={styles.divider} />
                      <Text style={styles.sectionLabel}>Related Products</Text>
                      <FlatList
                        horizontal
                        data={related}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                          <RelatedCard
                            productId={item.id}
                            onPress={() => {
                              closeProduct();
                              setTimeout(() => openProduct(item.id), 200);
                            }}
                          />
                        )}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 8 }}
                      />
                    </>
                  )}
                </View>
              </ScrollView>

              {/* Sticky bottom CTA */}
              <View style={styles.footer}>
                {qty === 0 ? (
                  <View style={styles.footerRow}>
                    <View style={styles.footerPriceCol}>
                      <Text style={styles.footerPriceLabel}>Total price</Text>
                      <Text style={styles.footerPrice}>₹{product.price}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.addToCartBtn}
                      activeOpacity={0.85}
                      onPress={() => handleAction({ type: 'ADD_TO_CART', payload: { id: product.id } })}
                    >
                      <Text style={styles.addToCartBtnText}>Add to Cart →</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.footerRow}>
                    <View style={styles.footerPriceCol}>
                      <Text style={styles.footerPriceLabel}>Total price</Text>
                      <Text style={styles.footerPrice}>₹{product.price * qty}</Text>
                    </View>
                    <View style={styles.footerStepper}>
                      <TouchableOpacity onPress={() => handleAction({ type: 'REMOVE_FROM_CART', payload: { id: product.id } })} style={styles.footerStepBtn}>
                        <Text style={styles.footerStepTxt}>−</Text>
                      </TouchableOpacity>
                      <Text style={styles.footerQty}>{qty}</Text>
                      <TouchableOpacity onPress={() => handleAction({ type: 'ADD_TO_CART', payload: { id: product.id } })} style={styles.footerStepBtn}>
                        <Text style={styles.footerStepTxt}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            </>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  panel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: SCREEN_H * 0.88,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  scroll: { paddingBottom: 100 },
  closeBtn: {
    position: 'absolute',
    top: 12,
    right: 14,
    zIndex: 10,
    backgroundColor: '#F1F5F9',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtnText: { fontSize: 14, color: '#555', fontWeight: '700' },

  heroTile: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  heroImg: { width: '65%', height: '65%' },
  heroBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#E8435A',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  heroBadgeText: { color: '#FFF', fontSize: 11, fontWeight: '800' },

  body: { padding: 16 },
  brandChip: {
    alignSelf: 'flex-start',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 8,
  },
  brandText: { fontSize: 11, fontWeight: '700', color: '#475569' },

  productName: { fontSize: 20, fontWeight: '800', color: '#1C1C1C', letterSpacing: -0.3, marginBottom: 6 },

  ratingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  ratingVal: { fontSize: 13, fontWeight: '700', color: '#1C1C1C' },
  reviewCount: { fontSize: 12, color: '#888', marginLeft: 4 },

  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginBottom: 12 },
  price: { fontSize: 24, fontWeight: '900', color: '#1C1C1C' },
  originalPrice: { fontSize: 15, color: '#AAA', textDecorationLine: 'line-through' },
  discountChip: { backgroundColor: '#DCFCE7', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  discountChipText: { color: '#166534', fontSize: 11, fontWeight: '800' },

  divider: { height: 1, backgroundColor: '#F0F0F0', marginVertical: 14 },
  sectionLabel: { fontSize: 15, fontWeight: '800', color: '#1C1C1C', marginBottom: 8 },
  description: { fontSize: 13, color: '#555', lineHeight: 20, marginBottom: 12 },

  deliveryCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  deliveryRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  deliveryIcon: { fontSize: 18, marginTop: 1 },
  deliveryTitle: { fontSize: 13, fontWeight: '700', color: '#1C1C1C' },
  deliverySub: { fontSize: 11, color: '#888', marginTop: 1 },

  // Footer
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    padding: 16,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.08, shadowRadius: 8 },
      android: { elevation: 8 },
      default: {},
    }),
  },
  footerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  footerPriceCol: {},
  footerPriceLabel: { fontSize: 11, color: '#888', fontWeight: '600' },
  footerPrice: { fontSize: 18, fontWeight: '900', color: '#1C1C1C' },
  addToCartBtn: {
    flex: 1,
    backgroundColor: '#1A9E3F',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginLeft: 16,
  },
  addToCartBtnText: { color: '#FFF', fontSize: 15, fontWeight: '800' },
  footerStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A9E3F',
    borderRadius: 12,
    paddingHorizontal: 8,
    height: 48,
    gap: 8,
    flex: 1,
    marginLeft: 16,
    justifyContent: 'space-between',
  },
  footerStepBtn: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  footerStepTxt: { color: '#FFF', fontSize: 22, fontWeight: '800' },
  footerQty: { color: '#FFF', fontSize: 18, fontWeight: '800', minWidth: 24, textAlign: 'center' },
});
