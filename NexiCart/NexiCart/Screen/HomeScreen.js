import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  FlatList,
  RefreshControl,
  Dimensions,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useProductStore } from '../Stores/ProductStore';
import { useCartStore } from '../Stores/CartStore';
import { useAuthStore } from '../Stores/authStore';
import CategoryFilter from '../Components/CategoryFilter';
import SearchHeader from '../Components/SearchHeader';
import LinearGradient from 'react-native-linear-gradient';

const { width } = Dimensions.get('window');
const cardWidth = (width - 48) / 2; // 48 = padding + margins

const HomeScreen = ({ navigation }) => {
  const { products, selectedCategory, getFilteredProducts, fetchProducts, isLoading, error } = useProductStore();
  const { items: cartItems, addItem, isHydrated, getItemCount, isInCart, getItemQuantity } = useCartStore();
  const { token } = useAuthStore();

  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch products on component mount
  useEffect(() => {
    fetchProducts();
  }, []);

  // Debug logs
  useEffect(() => {
    console.log("Cart hydrated:", isHydrated);
    console.log("Cart items:", cartItems.length);
    if (cartItems.length > 0) {
      console.log("Cart contents:", cartItems.map(item => ({ name: item.name, quantity: item.quantity })));
    }
    console.log("Auth token:", !!token);
  }, [isHydrated, cartItems, token]);

  useEffect(() => {
    console.log("Products from store:", products.length);
  }, [products]);

  // Handle pull-to-refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProducts();
    setRefreshing(false);
  };

  // Filter products
  const filteredProducts = React.useMemo(() => {
    let result = getFilteredProducts();

    if (searchQuery) {
      result = result.filter((product) => {
        const categoryName =
          typeof product.category === "string"
            ? product.category
            : product.category?.category || "";

        return (
          product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          categoryName.toLowerCase().includes(searchQuery.toLowerCase())
        );
      });
    }

    return result;
  }, [products, selectedCategory, searchQuery]);

  // Render product card
  const renderItem = ({ item }) => {
    const handleAddToCart = (e) => {
      e.stopPropagation();
      console.log('Adding to cart:', item.name);
      addItem(item);
    };

    const displayPrice = item.price || 0;
    const displayOriginalPrice = item.originalPrice || null;
    const displayImage = item.images?.[0]?.url || 'https://via.placeholder.com/150';
    const displayRating = item.rating || 0;
    const displayReviews = item.reviews || 0;
    const displayCategory =
      typeof item.category === "string"
        ? item.category
        : item.category?.category || "Uncategorized";
    const displayInStock = item.inStock !== undefined ? item.inStock : true;
    const displayDiscount = item.discount || 0;

    const itemInCart = isInCart(item._id);
    const itemQuantity = getItemQuantity(item._id);

    return (
      <TouchableOpacity
        onPress={() => navigation.navigate('ProductDetail', { product: item })}
        className="bg-white rounded-3xl mx-2 mb-4 overflow-hidden"
        style={{
          width: cardWidth,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.12,
          shadowRadius: 16,
          elevation: 12,
        }}
      >
        {/* Product Image */}
        <View className="relative">
          <Image
            source={{ uri: displayImage }}
            className="w-full h-40"
            resizeMode="cover"
          />

          {/* Discount Badge */}
          {displayDiscount > 0 && (
            <View className="absolute top-3 left-3 bg-red-500 px-2 py-1 rounded-full">
              <Text className="text-white text-xs font-bold">
                -{displayDiscount}%
              </Text>
            </View>
          )}

          {/* Rating */}
          {displayRating > 0 && (
            <View className="absolute bottom-3 left-3 bg-black/70 px-2 py-1 rounded-lg">
              <Text className="text-white text-xs font-semibold">
                ⭐ {displayRating}
              </Text>
            </View>
          )}

          {/* In Cart Indicator */}
          {itemInCart && (
            <View className="absolute bottom-3 right-3 bg-green-500 px-2 py-1 rounded-lg">
              <Text className="text-white text-xs font-semibold">
                {itemQuantity} in cart
              </Text>
            </View>
          )}

          {/* Out of Stock */}
          {!displayInStock && (
            <View className="absolute inset-0 bg-black/50 items-center justify-center">
              <Text className="text-white font-bold">Out of Stock</Text>
            </View>
          )}
        </View>

        {/* Product Details */}
        <View className="p-3">
          <Text className="text-gray-500 text-xs uppercase tracking-wider mb-1">
            {displayCategory}
          </Text>
          <Text
            className="font-bold text-gray-800 text-sm mb-2"
            numberOfLines={2}
          >
            {item.name || 'Unnamed Product'}
          </Text>

          <View className="flex-row items-center justify-between mb-3">
            <View>
              <Text className="font-bold text-lg text-indigo-600">
                ${displayPrice}
              </Text>
              {displayOriginalPrice && (
                <Text className="text-gray-400 text-xs line-through">
                  ${displayOriginalPrice}
                </Text>
              )}
            </View>
            {displayReviews > 0 && (
              <Text className="text-gray-500 text-xs">
                ({displayReviews} reviews)
              </Text>
            )}
          </View>

          {/* Add to Cart Button */}
          <TouchableOpacity
            onPress={handleAddToCart}
            disabled={!displayInStock}
            className="rounded-2xl overflow-hidden"
          >
            {displayInStock ? (
              <LinearGradient
                colors={itemInCart ? ['#10b981', '#059669'] : ['#6366f1', '#9333ea']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                className="py-2 px-4 flex-row items-center justify-center"
              >
                <Icon
                  name={itemInCart ? "check" : "add-shopping-cart"}
                  size={16}
                  color="white"
                />
                <Text className="font-semibold ml-1 text-sm text-white">
                  {itemInCart ? `Add More (${itemQuantity})` : "Add to Cart"}
                </Text>
              </LinearGradient>
            ) : (
              <View className="bg-gray-300 py-2 px-4 flex-row items-center justify-center">
                <Icon name="remove-shopping-cart" size={16} color="#9ca3af" />
                <Text className="font-semibold ml-1 text-sm text-gray-500">
                  Out of Stock
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  // Cart count
  const cartCount = getItemCount();

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />

      {/* Header */}
      <View className="bg-white px-4 py-4 shadow-sm">
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-1">
            <Text className="text-gray-500 text-sm">Good morning! 👋</Text>
            <Text className="text-2xl font-bold text-gray-800">
              Welcome to NexiCart
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('Cart')}
            className="relative bg-indigo-100 p-4 rounded-2xl"
          >
            <Icon name="shopping-cart" size={24} color="#6366f1" />
            {cartCount > 0 && (
              <View className="absolute -top-2 -right-2 bg-red-500 rounded-full w-6 h-6 items-center justify-center">
                <Text className="text-white text-xs font-bold">
                  {cartCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {!isHydrated && (
        <View className="bg-yellow-50 px-4 py-2">
          <Text className="text-yellow-800 text-sm text-center">
            Loading cart...
          </Text>
        </View>
      )}

      {/* Search Bar */}
      <SearchHeader
        onSearch={setSearchQuery}
        onFilter={() => {/* Add filter modal */}}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Categories */}
        <CategoryFilter navigation={navigation} />

        {/* Featured Banner */}
        <LinearGradient
          colors={['#9333ea', '#4f46e5', '#2563eb']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          className="mx-4 mb-6 rounded-3xl p-6 relative overflow-hidden"
        >
          <View className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
          <View className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12" />

          <View className="relative z-10">
            <Text className="text-white text-lg font-semibold mb-2">🔥 Flash Sale!</Text>
            <Text className="text-white text-3xl font-bold mb-2">Up to 50% OFF</Text>
            <Text className="text-white/90 mb-4">Limited time offer on electronics</Text>
            <TouchableOpacity className="bg-white/20 px-6 py-3 rounded-2xl self-start">
              <Text className="text-white font-semibold">Shop Now →</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Products Section */}
        <View className="px-4 mb-6">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-2xl font-bold text-gray-800">
              Featured Products
            </Text>
            <TouchableOpacity>
              <Text className="text-indigo-500 font-semibold">See All</Text>
            </TouchableOpacity>
          </View>

          {isLoading ? (
            <View className="items-center py-12">
              <Text className="text-gray-500 text-lg font-medium">Loading products...</Text>
            </View>
          ) : error ? (
            <View className="items-center py-12">
              <Icon name="error-outline" size={64} color="#ef4444" />
              <Text className="text-red-500 text-lg font-medium mt-4">
                Error: {error}
              </Text>
              <TouchableOpacity onPress={fetchProducts} className="mt-4">
                <Text className="text-indigo-500 font-semibold">Try Again</Text>
              </TouchableOpacity>
            </View>
          ) : filteredProducts.length === 0 ? (
            <View className="items-center py-12">
              <Icon name="search-off" size={64} color="#9ca3af" />
              <Text className="text-gray-500 text-lg font-medium mt-4">
                No products found
              </Text>
              <Text className="text-gray-400 text-center mt-2">
                Try adjusting your search or filter criteria
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredProducts}
              renderItem={renderItem}
              keyExtractor={item => item._id?.toString()}
              numColumns={2}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default HomeScreen;
