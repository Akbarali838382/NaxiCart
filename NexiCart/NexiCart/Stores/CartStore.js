// Stores/CartStore.js
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      total: 0,
      isHydrated: false, // ✅ Track hydration status

      // ✅ Set hydration status
      setHydrated: () => set({ isHydrated: true }),

      addItem: (product) => {
        console.log('Adding item to cart:', product.name); // ✅ Debug log
        set((state) => {
          const existingItem = state.items.find(item => item._id === product._id);
          let newItems;

          if (existingItem) {
            newItems = state.items.map(item =>
              item._id === product._id 
                ? { ...item, quantity: item.quantity + 1 } 
                : item
            );
          } else {
            newItems = [...state.items, { ...product, quantity: 1 }];
          }

          const newTotal = newItems.reduce((sum, item) => {
            return sum + ((item.price || 0) * (item.quantity || 1));
          }, 0);

          console.log('Cart updated - Items:', newItems.length, 'Total:', newTotal); // ✅ Debug log
          return { items: newItems, total: newTotal };
        });
      },

      removeItem: (productId) => {
        console.log('Removing item from cart:', productId); // ✅ Debug log
        set((state) => {
          const newItems = state.items.filter(item => item._id !== productId);
          const newTotal = newItems.reduce((sum, item) => {
            return sum + ((item.price || 0) * (item.quantity || 1));
          }, 0);

          console.log('After removal - Items:', newItems.length, 'Total:', newTotal); // ✅ Debug log
          return { items: newItems, total: newTotal };
        });
      },

      updateQuantity: (productId, quantity) => {
        console.log('Updating quantity:', productId, quantity); // ✅ Debug log
        set((state) => {
          if (quantity <= 0) {
            const newItems = state.items.filter(item => item._id !== productId);
            const newTotal = newItems.reduce((sum, item) => {
              return sum + ((item.price || 0) * (item.quantity || 1));
            }, 0);
            return { items: newItems, total: newTotal };
          }

          const newItems = state.items.map(item =>
            item._id === productId ? { ...item, quantity } : item
          );
          const newTotal = newItems.reduce((sum, item) => {
            return sum + ((item.price || 0) * (item.quantity || 1));
          }, 0);

          return { items: newItems, total: newTotal };
        });
      },

      clearCart: () => {
        console.log('Clearing cart'); // ✅ Debug log
        set({ items: [], total: 0 });
      },

      // ✅ Get cart item count
      getItemCount: () => {
        const state = get();
        return state.items.reduce((count, item) => count + (item.quantity || 1), 0);
      },

      // ✅ Check if item is in cart
      isInCart: (productId) => {
        const state = get();
        return state.items.some(item => item._id === productId);
      },

      // ✅ Get item quantity in cart
      getItemQuantity: (productId) => {
        const state = get();
        const item = state.items.find(item => item._id === productId);
        return item ? item.quantity : 0;
      },
    }),
    {
      name: 'nexicart-storage', // ✅ More specific name
      storage: createJSONStorage(() => AsyncStorage), // ✅ Updated syntax
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.log('Cart rehydration failed:', error);
        } else {
          console.log('Cart rehydrated successfully:', {
            items: state?.items?.length || 0,
            total: state?.total || 0
          });
          // ✅ Set hydration flag after successful rehydration
          if (state) {
            state.isHydrated = true;
          }
        }
      },
      // ✅ Ensure proper serialization
      serialize: (state) => {
        console.log('Serializing cart state:', state.state.items.length, 'items');
        return JSON.stringify(state);
      },
      deserialize: (str) => {
        try {
          const parsed = JSON.parse(str);
          console.log('Deserializing cart state:', parsed.state?.items?.length || 0, 'items');
          return parsed;
        } catch (error) {
          console.log('Cart deserialization error:', error);
          return { state: { items: [], total: 0, isHydrated: false } };
        }
      },
    }
  )
);