import React, { useEffect, useState, useRef } from 'react';
import {
  StyleSheet,
  View,
  SafeAreaView,
  TouchableOpacity,
  Text,
  StatusBar as RNStatusBar,
  Platform,
  Modal,
  ScrollView,
  findNodeHandle,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import gsap from 'gsap';

// Types & Data
import { SDUIPayload } from './src/types/sdui';
import { validatePayload } from './src/schema/sdui.schema';
import { mockProducts } from './src/data/sduiPayload';
import { backToSchoolPayload } from './src/data/campaigns/backToSchool';
import { summerPlayhousePayload } from './src/data/campaigns/summerPlayhouse';
import { mysteryGiftCarnivalPayload } from './src/data/campaigns/mysteryGiftCarnival';

// Engine & State
import { ThemeProvider } from './src/engine/ThemeContext';
import { MasterRenderer } from './src/engine/MasterRenderer';
import { OverlayManager } from './src/engine/OverlayManager';
import { useCampaignStore } from './src/store/useCampaignStore';
import { useCartStore } from './src/store/useCartStore';
import { useUIStore } from './src/store/useUIStore';
import { getCachedPayload, cachePayload } from './src/cache/cache';
import { DeveloperDashboard } from './src/dev/DeveloperDashboard';
import { SkeletonLoader } from './src/components/SkeletonLoader';
import { CartDrawer } from './src/components/CartDrawer';

// Modals
import { SearchModal } from './src/components/modals/SearchModal';
import { ProductDetailModal } from './src/components/modals/ProductDetailModal';
import AddressModal from './src/components/modals/AddressModal';
import { FilterModal } from './src/components/modals/FilterModal';
import { RewardModal } from './src/components/modals/RewardModal';

// ─── Kiddo brand colour (consistent across campaigns like Blinkit's green) ───
const KIDDO_BRAND = '#E8435A'; // Coral-pink from Kiddo logo

function MainAppShell() {
  const {
    activeCampaign,
    setCampaign,
    setBlocks,
    updateTheme,
    setOverlay,
    setValidationErrors,
    injectCorruptPayload,
    updatePerformanceStats,
  } = useCampaignStore();

  const blocks = useCampaignStore((s) => s.blocks);
  const cart   = useCartStore((s) => s.cart);

  const {
    searchVisible,  openSearch,
    addressVisible, openAddress,
    filterVisible,  openFilter,
    rewardVisible,
    selectedProductId,
    selectedAddressLabel,
    selectedAddressText,
  } = useUIStore();

  const [devDashboardVisible, setDevDashboardVisible] = useState(false);
  const [settingsVisible,     setSettingsVisible]     = useState(false);
  const [cartDrawerVisible,   setCartDrawerVisible]   = useState(false);
  const [isLoading,           setIsLoading]           = useState(true);

  const totalCartCount = Object.values(cart).reduce((acc, qty) => acc + qty, 0);

  // ── GSAP Animation Refs ──────────────────────────────────────────────────
  const headerRef = useRef<View>(null);
  const logoRef = useRef<View>(null);
  const locationRef = useRef<View>(null);
  const cartRef = useRef<View>(null);
  const menuRef = useRef<View>(null);
  const searchBarRef = useRef<View>(null);
  const filterRef = useRef<View>(null);

  // Helper to safely extract raw DOM Node from React Native component refs
  const getDOMNode = (ref: React.RefObject<any>) => {
    if (!ref.current) return null;
    if (Platform.OS !== 'web') return null;
    try {
      return findNodeHandle(ref.current) as any;
    } catch (e) {
      return ref.current;
    }
  };

  // ── Entrance Animations on Web ───────────────────────────────────────────
  useEffect(() => {
    if (Platform.OS === 'web') {
      const headerNode = getDOMNode(headerRef);
      const searchBarNode = getDOMNode(searchBarRef);
      const filterNode = getDOMNode(filterRef);

      if (headerNode) {
        gsap.fromTo(
          headerNode,
          { y: -100, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }
        );
      }

      if (searchBarNode) {
        gsap.fromTo(
          searchBarNode,
          { x: -30, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.8, delay: 0.2, ease: 'power3.out' }
        );
      }

      if (filterNode) {
        gsap.fromTo(
          filterNode,
          { scale: 0.8, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.6, delay: 0.4, ease: 'back.out(1.7)' }
        );
      }
    }
  }, []);

  // ── Hover Handlers ───────────────────────────────────────────────────────
  const handleMouseEnterLogo = () => {
    const node = getDOMNode(logoRef);
    if (node) gsap.to(node, { scale: 1.08, rotate: 3, duration: 0.3, ease: 'power2.out' });
  };

  const handleMouseLeaveLogo = () => {
    const node = getDOMNode(logoRef);
    if (node) gsap.to(node, { scale: 1, rotate: 0, duration: 0.3, ease: 'power2.out' });
  };

  const handleMouseEnterLocation = () => {
    const node = getDOMNode(locationRef);
    if (node) {
      gsap.to(node, {
        scale: 1.02,
        y: -1,
        borderColor: '#0C831F',
        boxShadow: '0 4px 12px rgba(12, 131, 31, 0.08)',
        duration: 0.25,
        ease: 'power2.out',
      });
    }
  };

  const handleMouseLeaveLocation = () => {
    const node = getDOMNode(locationRef);
    if (node) {
      gsap.to(node, {
        scale: 1,
        y: 0,
        borderColor: '#EFEFEF',
        boxShadow: 'none',
        duration: 0.25,
        ease: 'power2.out',
      });
    }
  };

  const handleMouseEnterCart = () => {
    const node = getDOMNode(cartRef);
    if (node) {
      gsap.to(node, {
        scale: 1.06,
        boxShadow: '0 6px 16px rgba(12, 131, 31, 0.25)',
        duration: 0.25,
        ease: 'power2.out',
      });
    }
  };

  const handleMouseLeaveCart = () => {
    const node = getDOMNode(cartRef);
    if (node) gsap.to(node, { scale: 1, boxShadow: 'none', duration: 0.25, ease: 'power2.out' });
  };

  const handleMouseEnterMenu = () => {
    const node = getDOMNode(menuRef);
    if (node) {
      gsap.to(node, {
        scale: 1.08,
        rotate: 90,
        backgroundColor: '#E5E7EB',
        duration: 0.3,
        ease: 'power2.out',
      });
    }
  };

  const handleMouseLeaveMenu = () => {
    const node = getDOMNode(menuRef);
    if (node) {
      gsap.to(node, {
        scale: 1,
        rotate: 0,
        backgroundColor: '#F8F8F8',
        duration: 0.3,
        ease: 'power2.out',
      });
    }
  };

  const handleMouseEnterFilter = () => {
    const node = getDOMNode(filterRef);
    if (node) {
      gsap.to(node, {
        scale: 1.05,
        borderColor: '#1C1C1C',
        backgroundColor: '#F3F4F6',
        duration: 0.25,
        ease: 'power2.out',
      });
    }
  };

  const handleMouseLeaveFilter = () => {
    const node = getDOMNode(filterRef);
    if (node) {
      gsap.to(node, {
        scale: 1,
        borderColor: '#EFEFEF',
        backgroundColor: '#F8F8F8',
        duration: 0.25,
        ease: 'power2.out',
      });
    }
  };

  const handleMouseEnterSearch = () => {
    const node = getDOMNode(searchBarRef);
    if (node) {
      gsap.to(node, {
        scale: 1.01,
        borderColor: '#CCCCCC',
        boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
        duration: 0.25,
        ease: 'power2.out',
      });
    }
  };

  const handleMouseLeaveSearch = () => {
    const node = getDOMNode(searchBarRef);
    if (node) gsap.to(node, { scale: 1, borderColor: '#EFEFEF', boxShadow: 'none', duration: 0.25, ease: 'power2.out' });
  };

  // ── Cart Count Scale Pulse Micro-Animation ────────────────────────────────
  const prevCartCountRef = useRef(totalCartCount);

  useEffect(() => {
    const node = getDOMNode(cartRef);
    if (node) {
      if (totalCartCount > prevCartCountRef.current) {
        const tl = gsap.timeline();
        tl.to(node, { scale: 1.2, duration: 0.1, ease: 'power1.out' })
          .to(node, { scale: 0.95, duration: 0.1, ease: 'power1.in' })
          .to(node, { scale: 1, duration: 0.15, ease: 'power1.out' });
      }
    }
    prevCartCountRef.current = totalCartCount;
  }, [totalCartCount]);

  // ── Payload pipeline ─────────────────────────────────────────────────────
  const runPayloadPipeline = (payload: SDUIPayload) => {
    setIsLoading(true);
    const sizeKb = JSON.stringify(payload).length / 1024;
    const timer  = setTimeout(() => {
      let target = { ...payload };
      if (injectCorruptPayload) {
        target.blocks = [
          ...payload.blocks,
          { type: 'BROKEN_COMPONENT', id: 'corrupt_1' },
          { type: 'PRODUCT_GRID_2X2', id: 'corrupt_2', items: [] },
        ] as any;
      }
      const t0     = performance.now();
      const parsed = validatePayload(target);
      const t1     = performance.now();

      setCampaign(parsed.campaign);
      updateTheme(parsed.theme);
      setBlocks(parsed.blocks);
      setOverlay(parsed.overlay);
      setValidationErrors(parsed.errors);
      cachePayload(payload);
      updatePerformanceStats({
        mountedBlocks: parsed.blocks.length,
        payloadSizeKb: sizeKb,
        renderTimeMs:  Math.round(t1 - t0),
      });
      setIsLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  };

  useEffect(() => {
    let payload = mysteryGiftCarnivalPayload;
    if (activeCampaign === 'BACK_TO_SCHOOL')   payload = backToSchoolPayload;
    if (activeCampaign === 'SUMMER_PLAYHOUSE') payload = summerPlayhousePayload;
    return runPayloadPipeline(payload);
  }, [activeCampaign, injectCorruptPayload]);

  useEffect(() => {
    const cached = getCachedPayload();
    if (cached) {
      const parsed = validatePayload(cached);
      setCampaign(parsed.campaign);
      updateTheme(parsed.theme);
      setBlocks(parsed.blocks);
      setOverlay(parsed.overlay);
      setValidationErrors(parsed.errors);
    }
  }, []);

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safe}>

        {/* ── Kiddo Header (Blinkit-style layout, Kiddo brand color) ──────── */}
        <View ref={headerRef} style={styles.header}>

          {/* Row 1: Logo + Delivery time + Cart + Menu */}
          <View style={styles.topRow}>
            {/* Logo (long-press = Dev Dashboard) */}
            <TouchableOpacity
              activeOpacity={0.85}
              delayLongPress={3000}
              onLongPress={() => setDevDashboardVisible(true)}
              style={styles.logoArea}
              ref={logoRef as any}
              {...{ onMouseEnter: handleMouseEnterLogo, onMouseLeave: handleMouseLeaveLogo } as any}
            >
              <Text style={styles.logoText}>kiddo</Text>
              <View style={styles.deliveryMinuteBadge}>
                <Text style={styles.deliveryMinuteText}>⚡ 10 min</Text>
              </View>
            </TouchableOpacity>

            {/* Location picker */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={openAddress}
              style={styles.locationBtn}
              ref={locationRef as any}
              {...{ onMouseEnter: handleMouseEnterLocation, onMouseLeave: handleMouseLeaveLocation } as any}
            >
              <Text style={styles.locationIcon}>📍</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.locationLabel}>Delivering to</Text>
                <Text style={styles.locationValue} numberOfLines={1}>
                  {selectedAddressLabel} — {selectedAddressText} ▾
                </Text>
              </View>
            </TouchableOpacity>

            {/* Right icons */}
            <View style={styles.headerRight}>
              {/* Cart */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setCartDrawerVisible(true)}
                style={styles.cartBtn}
                ref={cartRef as any}
                {...{ onMouseEnter: handleMouseEnterCart, onMouseLeave: handleMouseLeaveCart } as any}
              >
                <Text style={styles.cartEmoji}>🛒</Text>
                {totalCartCount > 0 ? (
                  <View style={styles.cartBadge}>
                    <Text style={styles.cartBadgeText}>{totalCartCount}</Text>
                  </View>
                ) : (
                  <Text style={styles.cartBtnLabel}>Cart</Text>
                )}
              </TouchableOpacity>
              {/* Menu (opens Settings Modal) */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setSettingsVisible(true)}
                style={styles.menuBtn}
                ref={menuRef as any}
                {...{ onMouseEnter: handleMouseEnterMenu, onMouseLeave: handleMouseLeaveMenu } as any}
              >
                <Text style={styles.menuIcon}>☰</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Row 2: Search bar + Filter */}
          <View style={styles.searchRow}>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={openSearch}
              style={styles.searchBar}
              ref={searchBarRef as any}
              {...{ onMouseEnter: handleMouseEnterSearch, onMouseLeave: handleMouseLeaveSearch } as any}
            >
              <Text style={styles.searchIcon}>🔍</Text>
              <Text style={styles.searchPlaceholder}>Search "avocados", "milk", "chips"…</Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={openFilter}
              style={styles.filterBtn}
              ref={filterRef as any}
              {...{ onMouseEnter: handleMouseEnterFilter, onMouseLeave: handleMouseLeaveFilter } as any}
            >
              <Text style={styles.filterIcon}>⚙️</Text>
              <Text style={styles.filterText}>Filter</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Scrollable feed ──────────────────────────────────────────────── */}
        <View style={styles.feedWrapper}>
          {isLoading ? (
            <SkeletonLoader />
          ) : (
            <MasterRenderer
              blocks={blocks}
              paddingTop={0}
            />
          )}
        </View>

        {/* ── Campaign overlays (confetti, pencil rain, splash) ───────────── */}
        <OverlayManager />

        {/* ── Cart Drawer ──────────────────────────────────────────────────── */}
        <CartDrawer
          visible={cartDrawerVisible}
          onClose={() => setCartDrawerVisible(false)}
        />

        {/* ── Modals ───────────────────────────────────────────────────────── */}
        <SearchModal />
        <ProductDetailModal />
        <AddressModal />
        <FilterModal />
        <RewardModal />

        {/* ── Settings Drawer Modal ────────────────────────────────────────── */}
        <Modal
          visible={settingsVisible}
          transparent
          animationType="slide"
          statusBarTranslucent
          onRequestClose={() => setSettingsVisible(false)}
        >
          <View style={styles.menuModalRoot}>
            <TouchableOpacity
              style={StyleSheet.absoluteFill}
              activeOpacity={1}
              onPress={() => setSettingsVisible(false)}
            >
              <View style={styles.menuBackdrop} />
            </TouchableOpacity>

            <View style={styles.menuPanel}>
              <View style={styles.menuHeader}>
                <Text style={styles.menuTitle}>My Account</Text>
                <TouchableOpacity onPress={() => setSettingsVisible(false)} style={styles.closeBtn}>
                  <Text style={styles.closeBtnText}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
                {/* Profile card */}
                <View style={styles.profileCard}>
                  <Text style={styles.profileEmoji}>👤</Text>
                  <View>
                    <Text style={styles.profileName}>TechKiddo Reviewer</Text>
                    <Text style={styles.profilePhone}>reviewer@techkiddo.com</Text>
                  </View>
                </View>

                {/* Campaign switcher */}
                <Text style={styles.menuSectionLabel}>Active Campaigns (SDUI)</Text>
                <View style={styles.campaignList}>
                  {[
                    { id: 'MYSTERY_GIFT_CARNIVAL', label: '🎁 Mystery Gift Carnival', desc: 'Spin-and-win, confetti revealed coupons' },
                    { id: 'BACK_TO_SCHOOL', label: '🎒 Back to School Sale', desc: 'Pencils, markers, school backpacks & bags' },
                    { id: 'SUMMER_PLAYHOUSE', label: '🏊 Summer Playhouse Fun', desc: 'Splash pools, pool toys & swimwear' },
                  ].map((camp) => {
                    const active = activeCampaign === camp.id;
                    return (
                      <TouchableOpacity
                        key={camp.id}
                        style={[styles.campRow, active && styles.campRowActive]}
                        onPress={() => {
                          setCampaign(camp.id as any);
                          setSettingsVisible(false);
                        }}
                      >
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.campLabel, active && styles.campLabelActive]}>{camp.label}</Text>
                          <Text style={[styles.campDesc, active && styles.campDescActive]}>{camp.desc}</Text>
                        </View>
                        {active && <Text style={styles.campCheck}>✓</Text>}
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* General Actions */}
                <Text style={styles.menuSectionLabel}>Quick Settings</Text>
                <TouchableOpacity
                  style={styles.menuActionRow}
                  onPress={() => {
                    useCartStore.getState().clearCart();
                    setSettingsVisible(false);
                  }}
                >
                  <Text style={styles.menuActionText}>🗑️ Clear Cart Items</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.menuActionRow}
                  onPress={() => {
                    setSettingsVisible(false);
                    setDevDashboardVisible(true);
                  }}
                >
                  <Text style={styles.menuActionText}>🛠️ Open Developer Panel</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* ── Developer Dashboard (hold logo 3s) ───────────────────────────── */}
        <DeveloperDashboard
          visible={devDashboardVisible}
          onClose={() => setDevDashboardVisible(false)}
          onCampaignSimulate={(camp) => setCampaign(camp)}
        />
      </SafeAreaView>
    </View>
  );
}

export default function App() {
  const theme = useCampaignStore((s) => s.theme);
  return (
    <ThemeProvider theme={theme}>
      <StatusBar style="light" />
      <MainAppShell />
    </ThemeProvider>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F3F3F3',
  },
  safe: {
    flex: 1,
    paddingTop: RNStatusBar.currentHeight ?? 0,
    backgroundColor: '#FFFFFF', // Clean white background for the safe area/status bar
  },
  feedWrapper: {
    flex: 1,
    backgroundColor: '#F3F3F3',
  },

  // ── Header (Blinkit Web-Style White Header) ──────────────────────────────
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 10,
    zIndex: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#EFEFEF',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4 },
      android: { elevation: 3 },
      default: {},
    }),
  },

  // Row 1
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  logoArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logoText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#000000', // Premium black text for Kiddo logo
    letterSpacing: -0.5,
  },
  deliveryMinuteBadge: {
    backgroundColor: '#FDE68A', // Yellow highlight badge
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  deliveryMinuteText: {
    color: '#78350F', // Dark yellow/brown text
    fontSize: 10,
    fontWeight: '800',
  },
  locationBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F8F8F8',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: '#EFEFEF',
  },
  locationIcon: { fontSize: 14 },
  locationLabel: {
    fontSize: 9,
    color: '#666666',
    fontWeight: '600',
  },
  locationValue: {
    fontSize: 12,
    color: '#1C1C1C',
    fontWeight: '800',
    maxWidth: 140,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cartBtn: {
    position: 'relative',
    backgroundColor: '#0C831F', // Blinkit Green button!
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cartEmoji: { fontSize: 14, color: '#FFFFFF' },
  cartBtnLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  cartBadge: {
    backgroundColor: '#FFFFFF',
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    color: '#0C831F',
    fontSize: 10,
    fontWeight: '900',
  },
  menuBtn: {
    backgroundColor: '#F8F8F8',
    borderRadius: 10,
    padding: 8,
    borderWidth: 1,
    borderColor: '#EFEFEF',
  },
  menuIcon: {
    fontSize: 16,
    color: '#1C1C1C',
  },

  // Row 2 — Search
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 38,
    gap: 8,
    borderWidth: 1,
    borderColor: '#EFEFEF',
  },
  searchIcon: { fontSize: 13, color: '#666666' },
  searchPlaceholder: {
    flex: 1,
    fontSize: 13,
    color: '#666666',
    fontWeight: '500',
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F8F8F8',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 38,
    borderWidth: 1,
    borderColor: '#EFEFEF',
  },
  filterIcon: { fontSize: 14, color: '#1C1C1C' },
  filterText: {
    color: '#1C1C1C',
    fontSize: 12,
    fontWeight: '700',
  },

  // ── Settings Drawer Modal Styles ──────────────────────────────────────────
  menuModalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  menuBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  menuPanel: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    height: '70%',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.1, shadowRadius: 12 },
      android: { elevation: 16 },
      default: {},
    }),
  },
  menuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  menuTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },
  closeBtn: {
    backgroundColor: '#F1F5F9',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtnText: {
    fontSize: 13,
    color: '#4B5563',
    fontWeight: '700',
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    padding: 16,
    marginTop: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  profileEmoji: {
    fontSize: 32,
  },
  profileName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  profilePhone: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 1,
  },
  menuSectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 20,
    marginBottom: 10,
  },
  campaignList: {
    gap: 8,
  },
  campRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#FAFAFA',
  },
  campRowActive: {
    borderColor: '#0C831F',
    backgroundColor: '#F0FDF4',
  },
  campLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
  },
  campLabelActive: {
    color: '#0C831F',
  },
  campDesc: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  campDescActive: {
    color: '#166534',
  },
  campCheck: {
    color: '#0C831F',
    fontSize: 18,
    fontWeight: '800',
  },
  menuActionRow: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  menuActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
});
