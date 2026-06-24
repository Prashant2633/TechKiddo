import { create } from 'zustand';

export interface CartStore {
  cart: Record<string, number>;
  addItem: (id: string) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartStore>((set) => ({
  cart: {},
  addItem: (id) =>
    set((s) => ({
      cart: { ...s.cart, [id]: (s.cart[id] ?? 0) + 1 },
    })),
  removeItem: (id) =>
    set((s) => {
      const newCart = { ...s.cart };
      if (!newCart[id]) return s;
      if (newCart[id] > 1) {
        newCart[id] -= 1;
      } else {
        delete newCart[id];
      }
      return { cart: newCart };
    }),
  clearCart: () => set({ cart: {} }),
}));
