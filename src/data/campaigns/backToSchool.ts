import { SDUIPayload } from '../../types/sdui';
import { mockProducts, mockCategories, mockBrands } from '../sduiPayload';

export const backToSchoolPayload: SDUIPayload = {
  campaign: 'BACK_TO_SCHOOL',
  theme: {
    primary: '#1E40AF',     // Intense Primary Blue
    secondary: '#FACC15',   // High-Contrast Bright Yellow
    accent: '#F59E0B',      // Amber
    background: '#FEF08A',  // Intense Yellow background
    borderRadius: 12,
    darkMode: false
  },
  overlay: {
    type: 'FULL_SCREEN_OVERLAY',
    animation_url: 'https://assets.mixkit.co/lotties/pencil-rain.json' // Pencil rain overlay animation
  },
  blocks: [
    // CAMPAIGN_HEADER
    {
      type: 'CAMPAIGN_HEADER',
      id: 'bts_header_001',
      title: '🎒 Back To School Prep',
      subtitle: 'Stock up on crayons, backpacks, and lunchboxes before classes start!',
      deliveryText: 'Free Shipping today ⚡'
    },
    // BANNER_HERO
    {
      type: 'BANNER_HERO',
      id: 'bts_banner_002',
      imageUrl: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=800&auto=format&fit=crop&q=80',
      title: 'Double-Decker Pencil Cases',
      subtitle: 'Flat 30% off unicorn and space designs. Fits all crayons!',
      action: {
        type: 'DEEP_LINK',
        payload: { url: '/collection/pencil-cases' }
      }
    },
    // CATEGORY_STRIP
    {
      type: 'CATEGORY_STRIP',
      id: 'bts_categories_003',
      items: mockCategories.slice(0, 5) // School focus
    },
    // DYNAMIC_COLLECTION 1 (Lunchboxes & Bags)
    {
      type: 'DYNAMIC_COLLECTION',
      id: 'bts_collection_004',
      title: 'Lunchboxes & Bags',
      themeLabel: 'School Essentials',
      items: mockProducts.slice(4, 8) // School Bag, Pencil Case, Bento Box, Water Bottle
    },
    // DYNAMIC_COLLECTION 2 (Stationery)
    {
      type: 'DYNAMIC_COLLECTION',
      id: 'bts_collection_005',
      title: '✏️ Essential Stationery Sets',
      themeLabel: 'Best Sellers',
      items: mockProducts.slice(4, 10)
    },
    // DEAL_TIMER
    {
      type: 'DEAL_TIMER',
      id: 'bts_deal_006',
      title: '⏰ Midnight School Rush',
      endsAt: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
      items: mockProducts.slice(0, 4)
    },
    // PRODUCT_GRID_2X2
    {
      type: 'PRODUCT_GRID_2X2',
      id: 'bts_grid_007',
      title: '🍱 Durable Lunch Boxes',
      items: mockProducts.slice(2, 6)
    },
    // FEATURED_BRAND
    {
      type: 'FEATURED_BRAND',
      id: 'bts_brands_008',
      title: '🎖️ Top School Brands',
      items: mockBrands.slice(0, 2)
    }
  ]
};
