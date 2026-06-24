import { SDUIPayload } from '../../types/sdui';
import { mockProducts, mockCategories, mockBrands } from '../sduiPayload';

export const summerPlayhousePayload: SDUIPayload = {
  campaign: 'SUMMER_PLAYHOUSE',
  theme: {
    primary: '#0EA5E9',     // Ocean Blue
    secondary: '#38BDF8',   // Sky Blue
    accent: '#F59E0B',      // Amber
    background: '#F0F9FF',  // Soft water blue background
    borderRadius: 8,
    darkMode: false
  },
  overlay: {
    type: 'FULL_SCREEN_OVERLAY',
    animation_url: 'https://assets.mixkit.co/lotties/water-splash.json' // Water splash overlay animation
  },
  blocks: [
    // CAMPAIGN_HEADER
    {
      type: 'CAMPAIGN_HEADER',
      id: 'summer_header_001',
      title: '☀️ Summer Playhouse',
      subtitle: 'Dive into pool games, beach floats, and water guns!',
      deliveryText: 'Express Delivery in 10 Mins ⚡'
    },
    // BANNER_HERO
    {
      type: 'BANNER_HERO',
      id: 'summer_banner_002',
      imageUrl: 'https://images.unsplash.com/photo-1519225495810-7512c696505a?w=800&auto=format&fit=crop&q=80',
      title: 'Giant Flamingo Pool Floats',
      subtitle: 'Make a splash with high durability vinyl floats. Standard 1.2m size.',
      action: {
        type: 'DEEP_LINK',
        payload: { url: '/collection/pool-floats' }
      }
    },
    // CATEGORY_STRIP
    {
      type: 'CATEGORY_STRIP',
      id: 'summer_categories_003',
      items: mockCategories.slice(3, 7) // Pool and outdoor focus
    },
    // EVENT_BOOKING (Petting Zoo Tickets)
    {
      type: 'EVENT_BOOKING',
      id: 'summer_event_petting_zoo',
      title: 'Petting Zoo Tickets',
      subtitle: 'Feed and interact with rabbits, goats & friendly deer!',
      price: 199,
      imageUrl: 'https://images.unsplash.com/photo-1534567153574-2b12153a87f0?w=600&auto=format&fit=crop&q=80',
      action: {
        type: 'DEEP_LINK',
        payload: { url: '/booking/petting-zoo' }
      }
    },
    // DYNAMIC_COLLECTION 1 (Water Fun)
    {
      type: 'DYNAMIC_COLLECTION',
      id: 'summer_collection_004',
      title: '🌊 Poolside Adventures',
      themeLabel: 'Splash Ready',
      items: mockProducts.slice(10, 16)
    },
    // DEAL_TIMER
    {
      type: 'DEAL_TIMER',
      id: 'summer_deal_005',
      title: '⏳ Summer Heatwave Deals',
      endsAt: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(), // 3 Hours
      items: mockProducts.slice(11, 15)
    },
    // DYNAMIC_COLLECTION 2 (Beach play)
    {
      type: 'DYNAMIC_COLLECTION',
      id: 'summer_collection_006',
      title: '🏖️ Sand Castle Kits',
      themeLabel: 'Flat 20% Off',
      items: mockProducts.slice(16, 20)
    },
    // PRODUCT_GRID_2X2
    {
      type: 'PRODUCT_GRID_2X2',
      id: 'summer_grid_007',
      title: '🤿 Swim Accessories',
      items: mockProducts.slice(13, 17)
    },
    // FEATURED_BRAND
    {
      type: 'FEATURED_BRAND',
      id: 'summer_brands_008',
      title: '🎖️ Top Splash Brands',
      items: mockBrands.slice(1, 3)
    }
  ]
};
