// screens/OrdersScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { useAuthStore } from '../Stores/authStore';
import { useOrderStore } from '../Stores/orderStore';

// ✅ Default Fallback Image
const DEFAULT_PRODUCT_IMAGE = "https://i.ibb.co/MBtjqXQ/no-image.png";

const OrdersScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const { token, logout } = useAuthStore();
  const { orders, loading, error, fetchOrders, clearError } = useOrderStore();

  const tabs = [
    { key: 'all', title: 'All Orders' },
    { key: 'processing', title: 'Processing' },
    { key: 'shipped', title: 'Shipped' },
    { key: 'delivered', title: 'Delivered' },
  ];

  useFocusEffect(
    React.useCallback(() => {
      loadOrders();
    }, [token])
  );

  const loadOrders = async () => {
    if (!token) {
      Alert.alert('Error', 'Please login to view your orders');
      return;
    }
    try {
      const result = await fetchOrders(token);
      if (!result.success) {
        if (result.error?.includes('401') || result.error?.includes('unauthorized')) {
          logout();
          Alert.alert('Session Expired', 'Please login again to continue');
        }
      }
    } catch (error) {
      console.error('Error loading orders:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'shipped': return 'bg-blue-100 text-blue-800';
      case 'processing': return 'bg-yellow-100 text-yellow-800';
      case 'pending': return 'bg-orange-100 text-orange-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return 'check-circle';
      case 'shipped': return 'local-shipping';
      case 'processing': return 'pending';
      case 'pending': return 'hourglass-empty';
      case 'cancelled': return 'cancel';
      default: return 'info';
    }
  };

  const getPaymentStatusColor = (paymentStatus) => {
    switch (paymentStatus?.toLowerCase()) {
      case 'paid': return 'text-green-600';
      case 'not paid': return 'text-red-600';
      case 'pending': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  const filteredOrders = activeTab === 'all'
    ? orders
    : orders.filter(order => order.status?.toLowerCase() === activeTab);

  const handleTrackOrder = (order) => {
    Alert.alert(
      'Track Order',
      `Order ID: ${order._id}\nStatus: ${order.status}\nPayment: ${order.paymentInfo?.status || 'N/A'}`
    );
  };

  const handleViewDetails = (orderId) => {
    navigation.navigate('OrderDetails', { orderId });
  };

  const handleReorder = (orderId) => {
    Alert.alert(
      'Reorder',
      'Would you like to add these items to your cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Add to Cart', onPress: () => Alert.alert('Success', 'Items added to cart!') }
      ]
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // ✅ Updated Helper with fallback image
  const getProductData = (item) => {
    let imageUrl = null;
    let name = item.name || "Product Name";
    let price = item.price || 0;

    if (item.image) {
      imageUrl = item.image;
    }

    if (item.product && typeof item.product === "object") {
      if (item.product.name) name = item.product.name;
      if (item.product.price) price = item.product.price;

      if (!imageUrl) {
        if (Array.isArray(item.product.images) && item.product.images.length > 0) {
          imageUrl = item.product.images[0].url;
        } else if (item.product.image) {
          imageUrl = item.product.image;
        }
      }
    }

    if (!name) name = "Product Name";
    if (!price) price = 0;
    if (!imageUrl) imageUrl = DEFAULT_PRODUCT_IMAGE; // 👈 fallback

    return {
      name,
      price,
      image: imageUrl,
    };
  };

  const renderOrderItem = ({ item }) => {
    return (
      <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
        {/* Order Header */}
        <View className="flex-row justify-between items-start mb-3">
          <View className="flex-1">
            <Text className="text-gray-800 font-bold text-lg">
              #{item._id?.substring(item._id.length - 8).toUpperCase() || 'N/A'}
            </Text>
            <Text className="text-gray-600 text-sm">
              {formatDate(item.createdAt)}
            </Text>
            <View className="flex-row items-center mt-1">
              <Text className="text-gray-500 text-xs">Payment: </Text>
              <Text className={`text-xs font-semibold ${getPaymentStatusColor(item.paymentInfo?.status)}`}>
                {item.paymentInfo?.status || 'N/A'}
              </Text>
              <Text className="text-gray-500 text-xs ml-2">
                ({item.paymentMethod || 'N/A'})
              </Text>
            </View>
          </View>
          <View className={`px-3 py-1 rounded-full ${getStatusColor(item.status)}`}>
            <View className="flex-row items-center">
              <Icon name={getStatusIcon(item.status)} size={16} color="currentColor" />
              <Text className="ml-1 font-semibold capitalize text-xs">
                {item.status || 'Pending'}
              </Text>
            </View>
          </View>
        </View>

        {/* Order Items */}
        <View className="mb-4">
          {item.cartItems && item.cartItems.length > 0 ? (
            item.cartItems.slice(0, 2).map((cartItem, index) => {
              const productData = getProductData(cartItem);
              return (
                <View key={index} className="flex-row items-center mb-3">
                  <View className="w-12 h-12 rounded-xl bg-gray-200 overflow-hidden">
                    <View className="w-12 h-12 bg-gray-100 rounded-xl items-center justify-center">
                      <Text className="text-lg">📦</Text>
                    </View>
                  </View>
                  <View className="flex-1 ml-3">
                    <Text className="text-gray-700 font-medium" numberOfLines={1}>
                      {productData.name}
                    </Text>
                    <Text className="text-gray-500 text-sm">
                      Qty: {cartItem.quantity || 1} × ${productData.price.toFixed(2)}
                    </Text>
                  </View>
                  <Text className="text-gray-800 font-semibold">
                    ${(productData.price * (cartItem.quantity || 1)).toFixed(2)}
                  </Text>
                </View>
              );
            })
          ) : (
            <View className="flex-row items-center mb-3">
              <View className="w-12 h-12 rounded-xl bg-gray-200 items-center justify-center">
                <Icon name="inventory" size={20} color="#9ca3af" />
              </View>
              <View className="flex-1 ml-3">
                <Text className="text-gray-500">No items found</Text>
              </View>
            </View>
          )}

          {item.cartItems && item.cartItems.length > 2 && (
            <Text className="text-gray-500 text-center text-sm">
              +{item.cartItems.length - 2} more items
            </Text>
          )}
        </View>

        {/* Shipping Information */}
        {item.shippingAddress && (
          <View className="mb-4 p-3 bg-gray-50 rounded-xl">
            <Text className="text-gray-600 font-medium mb-1">Shipping To:</Text>
            <Text className="text-gray-800 font-semibold">
              {item.shippingAddress.name || 'Customer'}
            </Text>
            <Text className="text-gray-600 text-sm">
              {item.shippingAddress.address || 'Address not provided'}
            </Text>
            <Text className="text-gray-600 text-sm">
              {item.shippingAddress.city || ''} {item.shippingAddress.country || ''}
            </Text>
          </View>
        )}

        {/* Order Summary */}
        <View className="border-t border-gray-100 pt-3 mb-3">
          <View className="flex-row justify-between mb-1">
            <Text className="text-gray-600">Items ({item.cartItems?.length || 0}):</Text>
            <Text className="text-gray-800">
              ${item.totalPrice?.toFixed(2) || '0.00'}
            </Text>
          </View>
        </View>

        {/* Order Footer */}
        <View className="border-t border-gray-200 pt-3">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-gray-600 font-semibold">Total Amount</Text>
            <Text className="text-gray-800 font-bold text-lg">
              ${item.totalPrice?.toFixed(2) || '0.00'}
            </Text>
          </View>

          <View className="flex-row space-x-3">
            <TouchableOpacity
              onPress={() => handleTrackOrder(item)}
              className="flex-1 bg-indigo-100 py-3 rounded-xl"
            >
              <Text className="text-indigo-600 font-semibold text-center">Track Order</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleViewDetails(item._id)}
              className="flex-1 bg-gray-100 py-3 rounded-xl"
            >
              <Text className="text-gray-700 font-semibold text-center">View Details</Text>
            </TouchableOpacity>

            {item.status?.toLowerCase() === 'delivered' && (
              <TouchableOpacity
                onPress={() => handleReorder(item._id)}
                className="bg-indigo-600 px-4 py-3 rounded-xl"
              >
                <Text className="text-white font-semibold">Reorder</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  };

  if (loading && orders.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 justify-center items-center">
        <ActivityIndicator size="large" color="#6366f1" />
        <Text className="mt-4 text-gray-600">Loading your orders...</Text>
      </SafeAreaView>
    );
  }

  if (error && orders.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 justify-center items-center px-6">
        <View className="w-32 h-32 bg-gray-200 rounded-full items-center justify-center mb-6">
          <Icon name="error-outline" size={64} color="#9ca3af" />
        </View>
        <Text className="text-gray-800 text-2xl font-bold mb-2">Error Loading Orders</Text>
        <Text className="text-gray-600 text-center mb-8">{error}</Text>
        <TouchableOpacity
          onPress={loadOrders}
          className="bg-indigo-600 px-8 py-4 rounded-2xl mb-4"
        >
          <Text className="text-white font-bold text-lg">Try Again</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => navigation.navigate('Main')}
          className="bg-gray-200 px-8 py-4 rounded-2xl"
        >
          <Text className="text-gray-800 font-bold text-lg">Continue Shopping</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <LinearGradient
        colors={['#6366f1', '#9333ea']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        className="px-4 py-6"
      >
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
            <Icon name="arrow-back" size={28} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-xl font-bold flex-1">My Orders</Text>
          <TouchableOpacity onPress={loadOrders}>
            <Icon name="refresh" size={28} color="white" />
          </TouchableOpacity>
        </View>

        <View className="mt-2">
          <Text className="text-white/80 text-sm">
            {orders.length} order{orders.length !== 1 ? 's' : ''} found
          </Text>
        </View>
      </LinearGradient>

      {/* Tabs */}
      <View className="bg-white">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-4 py-4">
          {tabs.map((tab) => {
            const tabCount =
              tab.key === 'all'
                ? orders.length
                : orders.filter(order => order.status?.toLowerCase() === tab.key).length;
            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                className={`mr-6 pb-2 ${activeTab === tab.key ? 'border-b-2 border-indigo-600' : ''}`}
              >
                <Text className={`font-semibold ${activeTab === tab.key ? 'text-indigo-600' : 'text-gray-600'}`}>
                  {tab.title}
                </Text>
                <Text className={`text-xs text-center mt-1 ${activeTab === tab.key ? 'text-indigo-600' : 'text-gray-400'}`}>
                  {tabCount}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <View className="w-32 h-32 bg-gray-200 rounded-full items-center justify-center mb-6">
            <Icon name="shopping-bag" size={64} color="#9ca3af" />
          </View>
          <Text className="text-gray-800 text-2xl font-bold mb-2">No Orders Found</Text>
          <Text className="text-gray-600 text-center mb-8">
            {activeTab === 'all' ? "You haven't placed any orders yet" : `No ${activeTab} orders found`}
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Main')} className="bg-indigo-600 px-8 py-4 rounded-2xl">
            <Text className="text-white font-bold text-lg">Start Shopping</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredOrders}
          renderItem={renderOrderItem}
          keyExtractor={(item) => item._id || Math.random().toString()}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#6366f1']} tintColor="#6366f1" />}
        />
      )}
    </SafeAreaView>
  );
};

export default OrdersScreen;
