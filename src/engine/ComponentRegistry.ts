import React from 'react';
import { BannerHero } from '../components/BannerHero';
import { ProductGrid2x2 } from '../components/ProductGrid2x2';
import { DynamicCollection } from '../components/DynamicCollection';
import { CategoryStrip } from '../components/CategoryStrip';
import { FeaturedBrand } from '../components/FeaturedBrand';
import { DealTimer } from '../components/DealTimer';
import { CampaignHeader } from '../components/CampaignHeader';
import { EventBooking } from '../components/EventBooking';

export type RegistryMap = Record<string, React.ComponentType<any>>;

export const componentRegistry: RegistryMap = {
  BANNER_HERO: BannerHero,
  PRODUCT_GRID_2X2: ProductGrid2x2,
  DYNAMIC_COLLECTION: DynamicCollection,
  CATEGORY_STRIP: CategoryStrip,
  FEATURED_BRAND: FeaturedBrand,
  DEAL_TIMER: DealTimer,
  CAMPAIGN_HEADER: CampaignHeader,
  EVENT_BOOKING: EventBooking,
};

/**
 * Resolves a component from the registry based on type.
 * Returns null if the component type is not registered.
 */
export const resolveBlock = (type: string): React.ComponentType<any> | null => {
  return componentRegistry[type] ?? null;
};
