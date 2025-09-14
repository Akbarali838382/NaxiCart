// Stores/authStore.js
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCartStore } from './CartStore';

const API = __DEV__
  ? "http://10.0.2.2:8080/api/v1/user"
  : "https://naxicart-production.up.railway.app/api/v1/user";

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      loading: false,
      error: null,
      isHydrated: false,
      uploadingImage: false,

      // ✅ Set hydration status
      setHydrated: () => set({ isHydrated: true }),

      // Load saved auth (now handled by persist middleware)
      loadAuth: async () => {
        try {
          const savedToken = await AsyncStorage.getItem("token");
          const savedUser = await AsyncStorage.getItem("user");
          console.log("Loading auth - Token exists:", !!savedToken);
          console.log("Loading auth - User exists:", !!savedUser);
          
          if (savedToken && savedUser) {
            const parsedUser = JSON.parse(savedUser);
            console.log("Loaded user:", parsedUser);
            set({ token: savedToken, user: parsedUser });
          }
        } catch (e) {
          console.log("Error loading auth:", e);
        }
      },

      // Login
      login: async (email, password) => {
        set({ loading: true, error: null });
        try {
          const res = await axios.post(`${API}/login`, { email, password });
          const { user, token } = res.data;

          console.log("Login successful - User:", user);
          console.log("Login successful - Token exists:", !!token);

          // Save to AsyncStorage as backup
          await AsyncStorage.setItem("token", token);
          await AsyncStorage.setItem("user", JSON.stringify(user));

          set({ user, token, loading: false });
          return { success: true, user };
        } catch (err) {
          const message = err.response?.data?.message || "Login failed";
          console.log("Login error:", message);
          set({ error: message, loading: false });
          return { success: false, error: message };
        }
      },

      // ✅ Enhanced Register with better user data handling
      register: async (name, email, password) => {
        set({ loading: true, error: null });
        try {
          console.log("Registering user:", { name, email });
          const res = await axios.post(`${API}/register`, { name, email, password });
          console.log("Registration Response:", res.data);
          
          const { user, token } = res.data;
          
          // ✅ Enhanced user object with registration data
          const enhancedUser = {
            ...user,
            name: user.name || name,
            email: user.email || email,
            avatar: user.avatar || null, // Profile image
            registrationDate: new Date().toISOString(),
          };

          console.log("Enhanced user object:", enhancedUser);

          if (!token) {
            console.log("Warning: No token received from backend");
          }
          
          const finalToken = token || `temp-token-${Date.now()}`;
          
          // Save to AsyncStorage as backup
          await AsyncStorage.setItem("token", finalToken).catch(err => 
            console.log("Token Storage Error:", err)
          );
          await AsyncStorage.setItem("user", JSON.stringify(enhancedUser)).catch(err => 
            console.log("User Storage Error:", err)
          );

          set({ user: enhancedUser, token: finalToken, loading: false });
          console.log("User stored in state:", enhancedUser);
          
          return { success: true, user: enhancedUser };
        } catch (err) {
          console.log("Registration Error:", err);
          const message = err.response?.data?.message || "Registration failed";
          set({ error: message, loading: false });
          return { success: false, error: message };
        }
      },

      // ✅ Upload Profile Image
uploadProfileImage: async (imageUri) => {
  set({ uploadingImage: true, error: null });
  try {
    const { token } = get();
    if (!token) throw new Error("No authentication token found");

    const formData = new FormData();
    formData.append("file", {
      uri: imageUri,
      type: "image/jpeg",
      name: "profile.jpg",
    });

    const response = await axios.put(`${API}/update-picture`, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    });

    const { user } = response.data;
    await AsyncStorage.setItem("user", JSON.stringify(user));
    set({ user, uploadingImage: false });

    return { success: true, user };
  } catch (err) {
    const message = err.response?.data?.message || "Failed to upload image";
    set({ error: message, uploadingImage: false });
    return { success: false, error: message };
  }
},

// ✅ Update user profile (correct endpoint: PUT /profile-update)
updateProfile: async (userData) => {
  set({ loading: true, error: null });
  try {
    const { token } = get();
    console.log('Token being sent:', token); // Debug token
    if (!token) throw new Error('No authentication token found');

    const response = await axios.put(`${API}/profile-update`, userData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const { user } = response.data;
    await AsyncStorage.setItem('user', JSON.stringify(user));
    set({ user, loading: false });

    return { success: true, user };
  } catch (err) {
    console.error('Update profile error:', err.response?.data || err.message);
    const message = err.response?.data?.message || 'Failed to update profile';
    set({ error: message, loading: false });
    return { success: false, error: message };
  }
},


      // ✅ Delete Profile Image (simplified - your backend handles this in update)
      deleteProfileImage: async () => {
        set({ loading: true, error: null });
        try {
          const { user, token } = get();
          
          if (token && !token.startsWith('temp-token')) {
            // You might need to add a specific endpoint for deleting profile pic
            // or handle this in your updateProfilePicController by sending empty file
            console.log("Delete profile image - backend integration needed");
          }
          
          // Update user locally (remove avatar)
          const updatedUser = { ...user, profilePic: null };
          
          // Save to AsyncStorage
          await AsyncStorage.setItem("user", JSON.stringify(updatedUser));
          
          set({ user: updatedUser, loading: false });
          
          return { success: true };
        } catch (err) {
          console.log("Delete image error:", err);
          const message = "Failed to delete image";
          set({ error: message, loading: false });
          return { success: false, error: message };
        }
      },

      // Send Reset OTP
      sendResetOTP: async (email) => {
        set({ loading: true, error: null });
        try {
          console.log("📤 Sending request to:", `${API}/password-reset`);
          const res = await axios.post(`${API}/password-reset`, { email });
          console.log("✅ Response:", res.data);
          set({ loading: false });
          return { success: true, message: res.data.message };
        } catch (err) {
          console.log("❌ API Error:", err.response?.data || err.message);
          const message = err.response?.data?.message || 'Error in password reset API';
          set({ error: message, loading: false });
          return { success: false, error: message };
        }
      },

      // Verify OTP
      verifyOTP: async (email, otp) => {
        set({ loading: true, error: null });
        try {
          console.log("🔑 Sending OTP payload:", { email, otp });
          
          const res = await axios.post(`${API}/verify-otp`, { 
            email, 
            otp,
          });

          set({ loading: false });
          return { success: true, message: res.data.message };
        } catch (err) {
          const message = err.response?.data?.message || 'Failed to verify OTP';
          set({ error: message, loading: false });
          return { success: false, error: message };
        }
      },

      // Update password after OTP verification
      updatePassword: async (email, otp, newPassword) => {
        set({ loading: true, error: null });
        try {
          const res = await axios.post(`${API}/update-password-reset`, {
            email,
            otp,
            newPassword,
          });
          set({ loading: false });
          return { success: true, message: res.data.message };
        } catch (err) {
          const message = err.response?.data?.message || 'Failed to update password';
          set({ error: message, loading: false });
          return { success: false, error: message };
        }
      },

      // Logout
      logout: async () => {
        await AsyncStorage.removeItem("token");
        await AsyncStorage.removeItem("user");
        set({ user: null, token: null });
        useCartStore.getState().clearCart(); // clear cart on logout
      },

      // ✅ Get user stats (you can implement this with real data later)
      getUserStats: () => {
        const { user } = get();
        return {
          orders: 0, // TODO: Get from orders API
          wishlist: 0, // TODO: Get from wishlist API  
          reviews: 0, // TODO: Get from reviews API
        };
      },
    }),
    {
      name: 'nexicart-auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.log('Auth rehydration failed:', error);
        } else {
          console.log('Auth rehydrated successfully:', {
            hasUser: !!state?.user,
            hasToken: !!state?.token,
            userName: state?.user?.name,
            hasAvatar: !!state?.user?.avatar
          });
          if (state) {
            state.isHydrated = true;
          }
        }
      },
      // ✅ Persist only essential data
      partialize: (state) => ({
        user: state.user,
        token: state.token,
      }),
    }
  )
);