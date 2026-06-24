export type CampaignType = 'BACK_TO_SCHOOL' | 'SUMMER_PLAYHOUSE' | 'MYSTERY_GIFT_CARNIVAL';

export interface SDUITheme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  borderRadius: number;
  darkMode: boolean;
}

export interface SDUIAction {
  type:
    | 'ADD_TO_CART'
    | 'REMOVE_FROM_CART'
    | 'DEEP_LINK'
    | 'OPEN_PRODUCT'
    | 'OPEN_CATEGORY'
    | 'OPEN_CAMPAIGN'
    | 'APPLY_MYSTERY_GIFT_COUPON'
    | 'TRACK_EVENT';
  payload: Record<string, any>;
}

export interface ProductItem {
  id: string;
  name: string;
  imageUrl: string;
  price: number;
  originalPrice?: number;
  discountPercentage?: number;
  rating: number;
  reviewsCount?: number;
  brand?: string;
  description?: string;
  badge?: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  imageUrl: string;
  badge?: string;
}

export interface BrandItem {
  id: string;
  name: string;
  imageUrl: string;
  logoUrl: string;
  discountText: string;
  action?: SDUIAction;
}

export interface FullScreenOverlay {
  type: 'FULL_SCREEN_OVERLAY';
  animation_url: string; // Lottie file link, remote URL, WebP image
}

export type SDUIBlock =
  | {
      type: 'BANNER_HERO';
      id: string;
      imageUrl: string;
      title?: string;
      subtitle?: string;
      action?: SDUIAction;
    }
  | {
      type: 'PRODUCT_GRID_2X2';
      id: string;
      title: string;
      items: ProductItem[];
    }
  | {
      type: 'DYNAMIC_COLLECTION';
      id: string;
      title: string;
      themeLabel?: string;
      items: ProductItem[];
    }
  | {
      type: 'CATEGORY_STRIP';
      id: string;
      items: CategoryItem[];
    }
  | {
      type: 'FEATURED_BRAND';
      id: string;
      title: string;
      items: BrandItem[];
    }
  | {
      type: 'DEAL_TIMER';
      id: string;
      title: string;
      endsAt: string; // ISO Timestamp e.g. "2026-06-23T23:59:59Z"
      items: ProductItem[];
    }
  | {
      type: 'CAMPAIGN_HEADER';
      id: string;
      title: string;
      subtitle?: string;
      deliveryText?: string;
    }
  | {
      type: 'EVENT_BOOKING';
      id: string;
      title: string;
      subtitle: string;
      price: number;
      imageUrl?: string;
      action?: SDUIAction;
    };

export interface SDUIPayload {
  campaign: CampaignType;
  theme: SDUITheme;
  overlay?: FullScreenOverlay;
  blocks: SDUIBlock[];
}
