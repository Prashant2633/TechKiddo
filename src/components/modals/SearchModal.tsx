import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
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
import { ProductItem } from '../../types/sdui';

const { height: SCREEN_H } = Dimensions.get('window');

// ── Image resolver ────────────────────────────────────────────────────────────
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

// ── Search result card (compact) ─────────────────────────────────────────────
const SearchResultCard: React.FC<{ product: ProductItem; onPressProduct: (id: string) => void }> = ({ product, onPressProduct }) => {
  const qty = useCartStore((s) => s.cart[product.id] ?? 0);

  return (
    <View style={cardStyles.card}>
      <TouchableOpacity activeOpacity={0.85} onPress={() => onPressProduct(product.id)} style={cardStyles.imageWrap}>
        <View style={[cardStyles.imageTile, { backgroundColor: imageBg(product.name) }]}>
          <Image source={resolveImage(product.imageUrl)} style={cardStyles.image as any} resizeMode="contain" />
        </View>
        {product.discountPercentage && (
          <View style={cardStyles.discountBadge}>
            <Text style={cardStyles.discountText}>{product.discountPercentage}% OFF</Text>
          </View>
        )}
      </TouchableOpacity>

      <Text numberOfLines={2} style={cardStyles.name}>{product.name}</Text>

      <View style={cardStyles.priceRow}>
        <Text style={cardStyles.price}>₹{product.price}</Text>
        {product.originalPrice && (
          <Text style={cardStyles.oldPrice}>₹{product.originalPrice}</Text>
        )}
      </View>

      {qty === 0 ? (
        <TouchableOpacity
          style={cardStyles.addBtn}
          activeOpacity={0.8}
          onPress={() => handleAction({ type: 'ADD_TO_CART', payload: { id: product.id } })}
        >
          <Text style={cardStyles.addBtnText}>ADD +</Text>
        </TouchableOpacity>
      ) : (
        <View style={cardStyles.stepper}>
          <TouchableOpacity onPress={() => handleAction({ type: 'REMOVE_FROM_CART', payload: { id: product.id } })} style={cardStyles.stepBtn}>
            <Text style={cardStyles.stepTxt}>−</Text>
          </TouchableOpacity>
          <Text style={cardStyles.stepQty}>{qty}</Text>
          <TouchableOpacity onPress={() => handleAction({ type: 'ADD_TO_CART', payload: { id: product.id } })} style={cardStyles.stepBtn}>
            <Text style={cardStyles.stepTxt}>+</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const cardStyles = StyleSheet.create({
  card: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 8, borderWidth: 1, borderColor: '#EFEFEF', flex: 1, margin: 5 },
  imageWrap: { position: 'relative' },
  imageTile: { height: 90, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
  image: { width: '80%', height: '80%' },
  discountBadge: { position: 'absolute', top: 4, right: 4, backgroundColor: '#E8435A', paddingHorizontal: 4, paddingVertical: 2, borderRadius: 4 },
  discountText: { color: '#FFF', fontSize: 7, fontWeight: '800' },
  name: { fontSize: 12, fontWeight: '600', color: '#1C1C1C', lineHeight: 15, minHeight: 30, marginBottom: 4 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginBottom: 6 },
  price: { fontSize: 13, fontWeight: '800', color: '#1C1C1C' },
  oldPrice: { fontSize: 10, color: '#AAA', textDecorationLine: 'line-through' },
  addBtn: { backgroundColor: '#1A9E3F', borderRadius: 7, paddingVertical: 6, alignItems: 'center' },
  addBtnText: { color: '#FFF', fontSize: 11, fontWeight: '800' },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#1A9E3F', borderRadius: 7, paddingHorizontal: 4, height: 28 },
  stepBtn: { width: 24, height: 24, justifyContent: 'center', alignItems: 'center' },
  stepTxt: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  stepQty: { color: '#FFF', fontSize: 12, fontWeight: '800', minWidth: 16, textAlign: 'center' },
});

// ── Main SearchModal ──────────────────────────────────────────────────────────
export const SearchModal: React.FC = () => {
  const searchVisible = useUIStore((s) => s.searchVisible);
  const closeSearch   = useUIStore((s) => s.closeSearch);
  const openProduct   = useUIStore((s) => s.openProduct);

  const [query, setQuery]     = useState('');
  const [results, setResults] = useState<ProductItem[]>([]);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (searchVisible) {
      setQuery('');
      setResults([]);
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [searchVisible]);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const q = query.toLowerCase();
    setResults(
      mockProducts.filter((p) =>
        p.name.toLowerCase().includes(q) ||
        (p.brand ?? '').toLowerCase().includes(q) ||
        (p.description ?? '').toLowerCase().includes(q)
      ).slice(0, 24)
    );
  }, [query]);

  const POPULAR = ['Avocado', 'Almond Milk', 'Chips', 'Baby Food', 'Water Bottle', 'Backpack'];

  return (
    <Modal visible={searchVisible || false} transparent={false} animationType="fade" statusBarTranslucent onRequestClose={closeSearch}>
      <View style={styles.overlay}>
        {/* Search header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={closeSearch} style={styles.backBtn}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View style={styles.inputWrap}>
            <Text style={styles.searchIconText}>🔍</Text>
            <TextInput
              ref={inputRef}
              style={styles.input}
              placeholder='Search "milk", "avocado", "chips"…'
              placeholderTextColor="#AAA"
              value={query}
              onChangeText={setQuery}
              returnKeyType="search"
              autoCorrect={false}
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')} style={styles.clearBtn}>
                <Text style={styles.clearIcon}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Content */}
        {query.length === 0 ? (
          <View style={styles.emptyStateWrap}>
            <Text style={styles.sectionLabel}>Popular Searches</Text>
            <View style={styles.popularWrap}>
              {POPULAR.map((term) => (
                <TouchableOpacity key={term} onPress={() => setQuery(term)} style={styles.popularChip}>
                  <Text style={styles.popularChipText}>{term}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : results.length === 0 ? (
          <View style={styles.noResults}>
            <Text style={styles.noResultsEmoji}>🔍</Text>
            <Text style={styles.noResultsTitle}>No results for "{query}"</Text>
            <Text style={styles.noResultsSub}>Try searching for avocado, milk, or chips</Text>
          </View>
        ) : (
          <>
            <Text style={styles.resultsCount}>{results.length} result{results.length !== 1 ? 's' : ''} for "{query}"</Text>
            <FlatList
              data={results}
              keyExtractor={(item) => item.id}
              numColumns={2}
              renderItem={({ item }) => (
                <SearchResultCard
                  product={item}
                  onPressProduct={(id) => { closeSearch(); setTimeout(() => openProduct(id), 150); }}
                />
              )}
              contentContainerStyle={styles.grid}
              showsVerticalScrollIndicator={false}
            />
          </>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#F3F3F3',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8435A',
    paddingHorizontal: 14,
    paddingVertical: 10,
    paddingTop: Platform.OS === 'android' ? 40 : 10,
    gap: 10,
  },
  backBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 8,
    padding: 8,
  },
  backIcon: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 40,
    gap: 8,
  },
  searchIconText: { fontSize: 14 },
  input: { flex: 1, fontSize: 14, color: '#1C1C1C', fontWeight: '500' },
  clearBtn: { padding: 4 },
  clearIcon: { fontSize: 14, color: '#999' },

  emptyStateWrap: { padding: 16 },
  sectionLabel: { fontSize: 14, fontWeight: '700', color: '#1C1C1C', marginBottom: 12 },
  popularWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  popularChip: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  popularChipText: { fontSize: 13, color: '#333', fontWeight: '600' },

  noResults: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 80 },
  noResultsEmoji: { fontSize: 48, marginBottom: 12 },
  noResultsTitle: { fontSize: 18, fontWeight: '700', color: '#1C1C1C', marginBottom: 6 },
  noResultsSub: { fontSize: 13, color: '#888' },

  resultsCount: { paddingHorizontal: 16, paddingVertical: 10, fontSize: 13, fontWeight: '600', color: '#555' },
  grid: { paddingHorizontal: 10, paddingBottom: 40 },
});
