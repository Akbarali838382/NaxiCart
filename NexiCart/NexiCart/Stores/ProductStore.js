import { create } from 'zustand';
import axios from 'axios';
import { getAllProduct, getTopProduct, searchProducts } from '../api/products';

const API = __DEV__
  ? "http://10.0.2.2:8080/api/v1/category"   // local dev
  : "https://naxicart-production.up.railway.app/api/v1/category";

export const useProductStore = create((set, get) => ({
  products: [],
  topProducts: [],
  categories: [],
  selectedCategory: "All", // ✅ Set default to "All"
  isLoading: false,
  error: null,

  // Fetch all products
  fetchProducts: async () => {
    set({ isLoading: true, error: null });
    try {
      const products = await getAllProduct();
      set({ products, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  // Fetch top products
  fetchTopProducts: async () => {
    set({ isLoading: true, error: null });
    try {
      const topProducts = await getTopProduct();
      set({ topProducts, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  // Search products
  searchProducts: async (keyword, category = "") => {
    set({ isLoading: true, error: null });
    try {
      const products = await searchProducts(keyword, category);
      set({ products, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  // Set products
  setProducts: (products) => set({ products }),

  // Add product
  addProduct: (product) =>
    set((state) => ({
      products: [...state.products, product],
    })),

  // Set selected category
  setSelectedCategory: (category) => {
    console.log("Setting category:", category); // ✅ Debug log
    set({ selectedCategory: category });
  },

  // ✅ Single getFilteredProducts function with proper category handling
  getFilteredProducts: () => {
    const { products, selectedCategory } = get();
    
    console.log("Filtering - Selected Category:", selectedCategory); // ✅ Debug log
    console.log("Total products:", products.length); // ✅ Debug log
    
    // Show all products if no category selected or "All" is selected
    if (!selectedCategory || selectedCategory === "All") {
      return products;
    }

    const filtered = products.filter((product) => {
      // Handle different category structures from backend
      let categoryName = "";
      
      if (typeof product.category === "string") {
        categoryName = product.category;
      } else if (product.category?.category) {
        categoryName = product.category.category;
      } else if (product.category?.name) {
        categoryName = product.category.name;
      }

      const matches = categoryName && 
        categoryName.toLowerCase() === selectedCategory.toLowerCase();
      
      if (matches) {
        console.log("Product matched:", product.name, "Category:", categoryName); // ✅ Debug log
      }
      
      return matches;
    });

    console.log("Filtered products count:", filtered.length); // ✅ Debug log
    return filtered;
  },

  // Fetch categories
  fetchCategories: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await axios.get(`${API}/get-all`);
      const categories = res.data.categories || [];
      
      // ✅ Add "All" category at the beginning
      const categoriesWithAll = [
        { _id: "all", category: "All", name: "All" },
        ...categories
      ];
      
      set({ categories: categoriesWithAll, isLoading: false });
    } catch (err) {
      const message =
        err.response?.data?.message || "Failed to fetch categories";
      set({ error: message, isLoading: false });
    }
  },

  // ✅ Clear selected category (reset to show all products)
  clearCategoryFilter: () => set({ selectedCategory: "All" }),
}));