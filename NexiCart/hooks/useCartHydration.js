// hooks/useCartHydration.js
import { useEffect, useState } from 'react';
import { useCartStore } from '../Stores/CartStore';

export const useCartHydration = () => {
  const [isReady, setIsReady] = useState(false);
  const isHydrated = useCartStore(state => state.isHydrated);

  useEffect(() => {
    // Wait a bit for hydration to complete
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isHydrated && !isReady) {
      setIsReady(true);
    }
  }, [isHydrated, isReady]);

  return isReady && isHydrated;
};