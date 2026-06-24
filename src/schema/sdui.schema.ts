import { z } from 'zod';

export const CampaignTypeSchema = z.enum([
  'BACK_TO_SCHOOL',
  'SUMMER_PLAYHOUSE',
  'MYSTERY_GIFT_CARNIVAL',
]);

export const SDUIThemeSchema = z.object({
  primary: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/),
  secondary: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/),
  accent: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/),
  background: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/),
  borderRadius: z.number().default(12),
  darkMode: z.boolean().default(false),
});

export const SDUIActionSchema = z.object({
  type: z.enum([
    'ADD_TO_CART',
    'REMOVE_FROM_CART',
    'DEEP_LINK',
    'OPEN_PRODUCT',
    'OPEN_CATEGORY',
    'OPEN_CAMPAIGN',
    'APPLY_MYSTERY_GIFT_COUPON',
    'TRACK_EVENT',
  ]),
  payload: z.record(z.string(), z.any()).default({}),
});

export const ProductItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  imageUrl: z.string(),
  price: z.number().positive(),
  originalPrice: z.number().positive().optional(),
  discountPercentage: z.number().min(0).max(100).optional(),
  rating: z.number().min(0).max(5).default(4.0),
  reviewsCount: z.number().nonnegative().optional(),
  brand: z.string().optional(),
  description: z.string().optional(),
  badge: z.string().optional(),
});

export const CategoryItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  imageUrl: z.string(),
  badge: z.string().optional(),
});

export const BrandItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  imageUrl: z.string(),
  logoUrl: z.string(),
  discountText: z.string(),
  action: SDUIActionSchema.optional(),
});

export const FullScreenOverlaySchema = z.object({
  type: z.literal('FULL_SCREEN_OVERLAY'),
  animation_url: z.string(),
});

// Discriminated blocks
export const BannerHeroBlockSchema = z.object({
  type: z.literal('BANNER_HERO'),
  id: z.string(),
  imageUrl: z.string(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  action: SDUIActionSchema.optional(),
});

export const ProductGrid2x2BlockSchema = z.object({
  type: z.literal('PRODUCT_GRID_2X2'),
  id: z.string(),
  title: z.string(),
  items: z.array(ProductItemSchema),
});

export const DynamicCollectionBlockSchema = z.object({
  type: z.literal('DYNAMIC_COLLECTION'),
  id: z.string(),
  title: z.string(),
  themeLabel: z.string().optional(),
  items: z.array(ProductItemSchema),
});

export const CategoryStripBlockSchema = z.object({
  type: z.literal('CATEGORY_STRIP'),
  id: z.string(),
  items: z.array(CategoryItemSchema),
});

export const FeaturedBrandBlockSchema = z.object({
  type: z.literal('FEATURED_BRAND'),
  id: z.string(),
  title: z.string(),
  items: z.array(BrandItemSchema),
});

export const DealTimerBlockSchema = z.object({
  type: z.literal('DEAL_TIMER'),
  id: z.string(),
  title: z.string(),
  endsAt: z.string(), // ISO format validation
  items: z.array(ProductItemSchema),
});

export const CampaignHeaderBlockSchema = z.object({
  type: z.literal('CAMPAIGN_HEADER'),
  id: z.string(),
  title: z.string(),
  subtitle: z.string().optional(),
  deliveryText: z.string().optional(),
});

export const EventBookingBlockSchema = z.object({
  type: z.literal('EVENT_BOOKING'),
  id: z.string(),
  title: z.string(),
  subtitle: z.string(),
  price: z.number().positive(),
  imageUrl: z.string().optional(),
  action: SDUIActionSchema.optional(),
});

// Union of all schemas
export const SDUIBlockSchema = z.discriminatedUnion('type', [
  BannerHeroBlockSchema,
  ProductGrid2x2BlockSchema,
  DynamicCollectionBlockSchema,
  CategoryStripBlockSchema,
  FeaturedBrandBlockSchema,
  DealTimerBlockSchema,
  CampaignHeaderBlockSchema,
  EventBookingBlockSchema,
]);

export const SDUIPayloadSchema = z.object({
  campaign: CampaignTypeSchema,
  theme: SDUIThemeSchema,
  overlay: FullScreenOverlaySchema.optional(),
  blocks: z.array(z.any()), // Checked and parsed block-by-block for resilience
});

// Validation and recovery logger interface
export interface ValidationErrorLog {
  id: string;
  type: string;
  errorMsg: string;
  timestamp: string;
  recovered: boolean;
}

export interface ParseResult {
  campaign: z.infer<typeof CampaignTypeSchema>;
  theme: z.infer<typeof SDUIThemeSchema>;
  overlay?: z.infer<typeof FullScreenOverlaySchema>;
  blocks: z.infer<typeof SDUIBlockSchema>[];
  errors: ValidationErrorLog[];
}

/**
 * Validates the raw JSON payload block-by-block.
 * If a block fails validation or is unrecognized, it captures the error
 * for dashboard logs and recovers gracefully, skipping that block.
 */
export function validatePayload(raw: any): ParseResult {
  const errors: ValidationErrorLog[] = [];
  const parsedHeader = SDUIPayloadSchema.safeParse(raw);

  if (!parsedHeader.success) {
    // If the root layout wrapper is broken, fallback to empty layout with defaults
    return {
      campaign: 'MYSTERY_GIFT_CARNIVAL',
      theme: {
        primary: '#5B5FEF',
        secondary: '#8B5CF6',
        accent: '#F59E0B',
        background: '#F8FAFC',
        borderRadius: 12,
        darkMode: false,
      },
      blocks: [],
      errors: [
        {
          id: 'root',
          type: 'ROOT_PAYLOAD',
          errorMsg: parsedHeader.error.message,
          timestamp: new Date().toLocaleTimeString(),
          recovered: true,
        },
      ],
    };
  }

  const { campaign, theme, overlay, blocks: rawBlocks } = parsedHeader.data;
  const validatedBlocks: z.infer<typeof SDUIBlockSchema>[] = [];

  for (const block of rawBlocks) {
    if (!block || typeof block !== 'object') {
      errors.push({
        id: 'unknown_item',
        type: 'INVALID_JSON',
        errorMsg: 'Block node is not a valid object.',
        timestamp: new Date().toLocaleTimeString(),
        recovered: true,
      });
      continue;
    }

    const type = block.type;
    const id = block.id || `gen_${Math.random().toString(36).substr(2, 9)}`;

    // Try parsing the block
    const blockParsed = SDUIBlockSchema.safeParse(block);

    if (blockParsed.success) {
      validatedBlocks.push(blockParsed.data);
    } else {
      errors.push({
        id,
        type: typeof type === 'string' ? type : 'UNKNOWN_COMPONENT',
        errorMsg: blockParsed.error.issues.map((e: z.ZodIssue) => `${e.path.join('.')}: ${e.message}`).join(', '),
        timestamp: new Date().toLocaleTimeString(),
        recovered: true,
      });
    }
  }

  return {
    campaign,
    theme,
    overlay,
    blocks: validatedBlocks,
    errors,
  };
}
