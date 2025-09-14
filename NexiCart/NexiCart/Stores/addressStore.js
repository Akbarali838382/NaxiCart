import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { persist, createJSONStorage } from "zustand/middleware";

export const useAddressStore = create(
  persist(
    (set) => ({
      addresses: [],

      // ✅ Add address
      addAddress: (newAddress) =>
        set((state) => ({
          addresses: [
            ...state.addresses,
            { ...newAddress, id: Date.now(), isDefault: state.addresses.length === 0 },
          ],
        })),

      // ✅ Update address
      updateAddress: (updated) =>
        set((state) => ({
          addresses: state.addresses.map((addr) =>
            addr.id === updated.id ? updated : addr
          ),
        })),

      // ✅ Remove address
      removeAddress: (id) =>
        set((state) => ({
          addresses: state.addresses.filter((addr) => addr.id !== id),
        })),

      // ✅ Set default address
      setDefaultAddress: (id) =>
        set((state) => ({
          addresses: state.addresses.map((addr) => ({
            ...addr,
            isDefault: addr.id === id,
          })),
        })),
    }),
    {
      name: "address-storage", // storage key
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
