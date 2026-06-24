# Kiddo Commerce Engine — Server Driven UI at Scale

A production-grade, highly optimized Server Driven UI (SDUI) homepage rendering engine built in React Native (Expo) and TypeScript strict mode. The application acts strictly as a layout engine, dynamically rendering themes, campaigns, blocks, overlays, and actions completely configured by server-side JSON payloads.

---

## 1. Architectural System Diagrams

### SDUI Core Architecture Flow
```mermaid
graph TD
    Payload[Server JSON Payload] -->|Parse & Filter| Schema[Zod Schema Validator]
    Schema -->|Safe Payload| Store[Zustand & MMKV local Cache]
    Schema -->|Corrupt Node caught| DevDashboard[Registry Inspector Logs]
    Store -->|Feed Layout array| MasterList[MasterRenderer: FlashList]
    MasterList -->|Lookup Block type| Registry[ComponentRegistry Factory]
    Registry -->|Resolve Component| Renderer[BlockRenderer]
    Renderer -->|Render Isolated Card| Card[ProductCard]
    Card -->|Trigger Event| Dispatcher[Centralized ActionDispatcher]
    Dispatcher -->|Cart mutation / Route| BusinessLogic[State Mutation / Navigation]
```

### Component Registry Flow
```mermaid
graph LR
    BlockType[Block Type from JSON] --> Resolve{resolveBlock?}
    Resolve -->|Registered type| Component[Instantiate Component]
    Resolve -->|NEW_COMPONENT_V2 / Unknown| Fallback[Ignore & Log Warning]
    Component --> Render[Render to Feed cell]
    Fallback --> EmptyNode[Render Null: UI Stable]
```

### Action Dispatcher Flow
```mermaid
graph TD
    Click[Dumb Card Press] --> Dispatch[Dispatcher: handleAction]
    Dispatch --> Log[Push to Action Timeline Log]
    Dispatch --> Match{Action Type}
    Match -->|ADD_TO_CART| CartMutation[useCartStore.addItem]
    Match -->|DEEP_LINK| DeepLink[Trigger URL Router]
    Match -->|APPLY_MYSTERY_GIFT_COUPON| Coupon[Verify & Apply Mystery Reward]
```

### Theme Engine Flow
```mermaid
graph TD
    PayloadTheme[Theme payload from server] --> Provider[ThemeProvider context]
    Provider --> SharedValues[Reanimated useSharedValue]
    SharedValues --> Animation[withTiming 400ms duration]
    Animation --> AnimatedStyle[useAnimatedStyle bindings]
    AnimatedStyle --> Visuals[CTAs, Borders, Badges, Backgrounds]
```

### Campaign Engine Flow
```mermaid
graph TD
    CampaignStore[useCampaignStore activeCampaign] --> Overlay[OverlayManager]
    Overlay -->|BACK_TO_SCHOOL| PencilRain[Reanimated Pencil Rain Overlay]
    Overlay -->|SUMMER_PLAYHOUSE| Bubbles[Reanimated Rising Water Bubbles]
    Overlay -->|MYSTERY_GIFT_CARNIVAL| Confetti[Reanimated Drift Confetti]
    PencilRain --> Pointer[pointerEvents = none]
    Bubbles --> Pointer
    Confetti --> Pointer
```

---

## 2. Technical Stack & Architecture

- **React Native (Expo)**: Configured in strict TypeScript compiler mode.
- **Shopify FlashList**: Replaces standard FlatList for cells recycling, eliminating layout jumps.
- **Zustand & MMKV**: High-performance local caching and selective rendering subscription selectors.
- **Zod**: Robust payload validation. Caught schema errors are stripped to avoid rendering crashes.
- **React Native Reanimated**: Handles timing interpolations for campaign theme swaps and button spring scales.

---

## 3. Performance & State Strategies

### A. Render Isolation Boundary
To avoid standard React Native rendering bottlenecks, the application decouples cart modifications from list-level updates:
1. `ProductCard` components query *only* their specific quantity subscription:
   ```typescript
   const quantity = useCartStore((state) => state.cart[id] ?? 0);
   ```
2. The card is wrapped in a strict memoization comparator:
   ```typescript
   export const ProductCard = React.memo(ProductCardComponent, (prev, next) => {
     return prev.product.id === next.product.id && prev.width === next.width;
   });
   ```
3. **Result**: Mutating product A's cart quantity triggers **exactly one** render cycle for `ProductCard A`. The parent `FlashList`, sibling cards, and top-level banners are never re-evaluated.

### B. Virtualized Layout Performance
The master vertical feed renders inside a virtualized `FlashList` with cell recycling. Slashes and offsets are normalized dynamically, and clipped off-screen image subviews are reclaimed to protect against heap fragmentation.

---

## 4. Architectural Trade-offs & Decisions

### 1. Reanimated Particle overlays vs. Remote Lottie Files
- **Decision**: Built custom Reanimated particle engines for Confetti, Pencil Rain, and Water Bubbles, rather than parsing raw Lottie JSONs over HTTP.
- **Trade-off**: Increases initial Javascript bundle size slightly, but completely eliminates network latency, guarantees 60fps running entirely on the Native UI thread, and works offline.

### 2. Multi-stage payload parsing vs. Broad parsing
- **Decision**: Parsing blocks individually inside `validatePayload` rather than validating the entire payload as one schema.
- **Trade-off**: Requires custom looping overhead during startup, but allows the engine to recover successfully from broken block elements, rendering the valid blocks instead of displaying a crash screen.

---

## 5. Future Enhancements

1. **Server Driven Animation Bindings**: Deliver layout spring configurations directly in the payload (`damping`, `stiffness`) to allow remote adjustment of animation spring shapes.
2. **Schema Version Negotiation**: Send client-supported layout schemas in request headers so the server can tailor payloads matching specific local registry configurations.
3. **Optimistic Cart Offline Synchronization**: Store cart updates locally in MMKV and sync with remote endpoints when networking connectivity is recovered.
