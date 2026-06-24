import { SDUIPayload } from '../../types/sdui';
import { mockProducts, mockCategories, mockBrands } from '../sduiPayload';

export const mysteryGiftCarnivalPayload: SDUIPayload = {
  campaign: 'MYSTERY_GIFT_CARNIVAL',
  theme: {
    primary: '#EF4444',     // Bright Red
    secondary: '#F59E0B',   // Warm Gold
    accent: '#10B981',      // Emerald Green
    background: '#FFF5F5',  // Soft Red background
    borderRadius: 16,
    darkMode: false
  },
  overlay: {
    type: 'FULL_SCREEN_OVERLAY',
    animation_url: 'https://assets.mixkit.co/lotties/2345-confetti.json' // Confetti overlay
  },
  blocks: [
    // CAMPAIGN_HEADER
    {
      type: 'CAMPAIGN_HEADER',
      id: 'block_header_001',
      title: '🎪 Mystery Gift Carnival',
      subtitle: 'Unlock golden tickets & earn mystery coupons!',
      deliveryText: 'Express Delivery in 12 Mins ⚡'
    },
    // BANNER_HERO
    {
      type: 'BANNER_HERO',
      id: 'block_banner_002',
      imageUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=800&auto=format&fit=crop&q=80',
      title: 'Mega Carnival Rewards',
      subtitle: 'Spin & win guaranteed items on orders above ₹499.',
      action: {
        type: 'APPLY_MYSTERY_GIFT_COUPON',
        payload: { code: 'MYSTERY50' }
      }
    },
    // CATEGORY_STRIP
    {
      type: 'CATEGORY_STRIP',
      id: 'block_categories_003',
      items: mockCategories
    },
    // Trending Now Block
    {
      type: 'DYNAMIC_COLLECTION',
      id: 'block_collection_trending_carnival',
      title: '🔥 Trending Now',
      themeLabel: 'Best Sellers',
      items: mockProducts.slice(0, 4)
    },
    // DEAL_TIMER
    {
      type: 'DEAL_TIMER',
      id: 'block_deal_004',
      title: '⚡ Flash Carnival Deals',
      endsAt: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
      items: mockProducts.slice(20, 24)
    },
    // DYNAMIC_COLLECTION 1
    {
      type: 'DYNAMIC_COLLECTION',
      id: 'block_collection_005',
      title: '🎪 Carnival Special Snacks',
      themeLabel: 'Under ₹99',
      items: mockProducts.slice(24, 30)
    },
    // PRODUCT_GRID_2X2 1
    {
      type: 'PRODUCT_GRID_2X2',
      id: 'block_grid_006',
      title: '⭐ Top Carnival Games',
      items: mockProducts.slice(20, 24)
    },
    // FEATURED_BRAND
    {
      type: 'FEATURED_BRAND',
      id: 'block_brands_008',
      title: '🎖️ Featured Carnival Brands',
      items: mockBrands
    },
    // DYNAMIC_COLLECTION 2
    {
      type: 'DYNAMIC_COLLECTION',
      id: 'block_collection_009',
      title: '🎒 Back to School Bundles',
      themeLabel: 'Flat 30% Off',
      items: mockProducts.slice(0, 6)
    },
    // PRODUCT_GRID_2X2 2
    {
      type: 'PRODUCT_GRID_2X2',
      id: 'block_grid_010',
      title: '🌊 Poolside Adventures',
      items: mockProducts.slice(10, 14)
    }
  ]
};
