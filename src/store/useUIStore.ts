import { create } from 'zustand';

/**
 * UI Store — controls all modal/overlay visibility and selected entities.
 * Completely separate from CampaignStore so UI state never pollutes SDUI engine state.
 */

export interface UIStore {
  // Modals
  searchVisible: boolean;
  addressVisible: boolean;
  filterVisible: boolean;
  rewardVisible: boolean;
  selectedProductId: string | null;

  // Reward coupon context
  rewardCouponCode: string | null;

  // Address context
  selectedAddressLabel: string;
  selectedAddressText: string;

  // Filter state
  sortBy: 'default' | 'price_asc' | 'price_desc' | 'rating';
  maxPrice: number | null;

  // Actions
  openSearch: () => void;
  closeSearch: () => void;
  openAddress: () => void;
  closeAddress: () => void;
  openFilter: () => void;
  closeFilter: () => void;
  openReward: (code: string) => void;
  closeReward: () => void;
  openProduct: (id: string) => void;
  closeProduct: () => void;
  setSortBy: (sort: UIStore['sortBy']) => void;
  setMaxPrice: (price: number | null) => void;
  setSelectedAddress: (label: string, text: string) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  searchVisible: false,
  addressVisible: false,
  filterVisible: false,
  rewardVisible: false,
  selectedProductId: null,
  rewardCouponCode: null,
  selectedAddressLabel: 'Home',
  selectedAddressText: '4B, Central Avenue, Sector 12, New Delhi - 110001',
  sortBy: 'default',
  maxPrice: null,

  openSearch:  () => set({ searchVisible: true }),
  closeSearch: () => set({ searchVisible: false }),
  openAddress:  () => set({ addressVisible: true }),
  closeAddress: () => set({ addressVisible: false }),
  openFilter:  () => set({ filterVisible: true }),
  closeFilter: () => set({ filterVisible: false }),
  openReward:  (code) => set({ rewardVisible: true, rewardCouponCode: code }),
  closeReward: () => set({ rewardVisible: false, rewardCouponCode: null }),
  openProduct:  (id) => set({ selectedProductId: id }),
  closeProduct: () => set({ selectedProductId: null }),
  setSortBy:    (sort) => set({ sortBy: sort }),
  setMaxPrice:  (price) => set({ maxPrice: price }),
  setSelectedAddress: (label, text) => set({ selectedAddressLabel: label, selectedAddressText: text }),
}));
