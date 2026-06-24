import { SDUIAction } from '../types/sdui';
import { useCartStore } from '../store/useCartStore';
import { useCampaignStore } from '../store/useCampaignStore';
import { useUIStore } from '../store/useUIStore';

/**
 * Centrally processes actions dispatched from Server Driven UI blocks.
 * Keeps visual blocks decoupled and "dumb" — they only pass action objects here.
 * No alert() calls. Only state mutations and console logs.
 */
export const handleAction = (action?: SDUIAction) => {
  if (!action) return;

  const { type, payload } = action;

  // Log to developer dashboard action timeline
  useCampaignStore.getState().logAction(type, payload);

  switch (type) {
    case 'ADD_TO_CART': {
      const productId = payload?.id;
      if (productId) useCartStore.getState().addItem(productId);
      break;
    }

    case 'REMOVE_FROM_CART': {
      const productId = payload?.id;
      if (productId) useCartStore.getState().removeItem(productId);
      break;
    }

    case 'OPEN_PRODUCT': {
      const productId = payload?.productId ?? payload?.id;
      if (productId) useUIStore.getState().openProduct(productId);
      break;
    }

    case 'OPEN_CATEGORY': {
      const { categoryId } = payload ?? {};
      const store   = useCampaignStore.getState();
      const current = store.selectedCategoryId;
      store.setSelectedCategoryId(current === categoryId ? null : categoryId);
      break;
    }

    case 'APPLY_MYSTERY_GIFT_COUPON': {
      const code = payload?.code ?? 'MYSTERY50';
      useUIStore.getState().openReward(code);
      break;
    }

    case 'DEEP_LINK': {
      console.log('🔗 [SDUI Deep Link]', payload?.url);
      break;
    }

    case 'OPEN_CAMPAIGN': {
      console.log('🎪 [SDUI Switch Campaign]', payload?.campaignName);
      break;
    }

    case 'TRACK_EVENT': {
      console.log('📊 [SDUI Analytics]', payload?.eventName, payload?.properties);
      break;
    }

    default: {
      console.warn(`⚠️ [SDUI] Unrecognized action type: "${type}" — dropped gracefully.`);
    }
  }
};
