// screens/OrderDetailsScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useAuthStore } from '../Stores/authStore';
import { useOrderStore } from '../Stores/orderStore';

// ✅ Default Fallback Image
const DEFAULT_PRODUCT_IMAGE = "https://i.ibb.co/MBtjqXQ/no-image.png";

const OrderDetailsScreen = ({ route, navigation }) => {
  const { orderId } = route.params;
  const [refreshing, setRefreshing] = useState(false);
  const [orderDetails, setOrderDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  const { token, logout } = useAuthStore();
  const { getOrderById } = useOrderStore();

  useEffect(() => {
    loadOrderDetails();
  }, [orderId]);

  const loadOrderDetails = async () => {
    if (!token) {
      Alert.alert('Error', 'Please login to view order details');
      navigation.goBack();
      return;
    }

    try {
      setLoading(true);
      // You'll need to implement this method in your orderStore
      const result = await getOrderById(orderId, token);
      
      if (result.success) {
        setOrderDetails(result.data);
      } else {
        if (result.error?.includes('401') || result.error?.includes('unauthorized')) {
          logout();
          Alert.alert('Session Expired', 'Please login again to continue');
          navigation.navigate('Login');
        } else {
          Alert.alert('Error', result.error || 'Failed to load order details');
        }
      }
    } catch (error) {
      console.error('Error loading order details:', error);
      Alert.alert('Error', 'Something went wrong while loading order details');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadOrderDetails();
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

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getProductData = (item) => {
  const product = item.product || {};
  const name = product.name || item.name || "Product Name";
  const price = product.price || item.price || 0;

  // Use product.images[0].url if exists
  let image = DEFAULT_PRODUCT_IMAGE;
  if (Array.isArray(product.images) && product.images.length > 0) {
    image = product.images[0].url || DEFAULT_PRODUCT_IMAGE;
  } else if (product.image) {
    image = product.image;
  } else if (item.image) {
    image = item.image;
  }

  return { name, price, image };
};


  const handleTrackOrder = () => {
    if (orderDetails?.trackingInfo?.trackingNumber) {
      const trackingUrl = `https://track.example.com/${orderDetails.trackingInfo.trackingNumber}`;
      Linking.openURL(trackingUrl).catch(() => {
        Alert.alert('Error', 'Could not open tracking link');
      });
    } else {
      Alert.alert(
        'Tracking Information',
        `Order Status: ${orderDetails?.status}\nTracking will be available once your order ships.`
      );
    }
  };

  const handleCancelOrder = () => {
    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => {
            // Implement cancel order logic
            Alert.alert('Order Cancelled', 'Your order has been cancelled successfully');
          }
        }
      ]
    );
  };

  const handleContactSupport = () => {
    Alert.alert(
      'Contact Support',
      'How would you like to contact our support team?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call', onPress: () => Linking.openURL('tel:+1234567890') },
        { text: 'Email', onPress: () => Linking.openURL('mailto:support@example.com') }
      ]
    );
  };

  const handleReorder = () => {
    Alert.alert(
      'Reorder Items',
      'Would you like to add these items to your cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Add to Cart',
          onPress: () => {
            // Implement reorder logic
            Alert.alert('Success', 'Items added to cart!');
          }
        }
      ]
    );
  };

  const renderOrderStatusTimeline = () => {
    const statuses = ['pending', 'processing', 'shipped', 'delivered'];
    const currentStatusIndex = statuses.indexOf(orderDetails?.status?.toLowerCase() || 'pending');
    
    return (
      <View className="bg-white rounded-2xl p-4 mb-4">
        <Text className="text-gray-800 font-bold text-lg mb-4">Order Progress</Text>
        
        {statuses.map((status, index) => {
          const isCompleted = index <= currentStatusIndex;
          const isCurrent = index === currentStatusIndex;
          
          return (
            <View key={status} className="flex-row items-center mb-4 last:mb-0">
              <View className={`w-8 h-8 rounded-full items-center justify-center ${
                isCompleted ? 'bg-green-500' : 'bg-gray-200'
              }`}>
                {isCompleted ? (
                  <Icon name="check" size={16} color="white" />
                ) : (
                  <View className="w-3 h-3 rounded-full bg-gray-400" />
                )}
              </View>
              
              <View className="flex-1 ml-3">
                <Text className={`font-medium capitalize ${
                  isCurrent ? 'text-indigo-600' : isCompleted ? 'text-green-600' : 'text-gray-500'
                }`}>
                  {status === 'processing' ? 'Processing' : status}
                </Text>
                {isCurrent && (
                  <Text className="text-sm text-gray-500">
                    Current Status - {formatDate(orderDetails?.updatedAt || orderDetails?.createdAt)}
                  </Text>
                )}
              </View>
              
              {index < statuses.length - 1 && (
                <View className={`w-0.5 h-6 ml-4 -mb-4 ${
                  isCompleted ? 'bg-green-500' : 'bg-gray-200'
                }`} />
              )}
            </View>
          );
        })}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 justify-center items-center">
        <ActivityIndicator size="large" color="#6366f1" />
        <Text className="mt-4 text-gray-600">Loading order details...</Text>
      </SafeAreaView>
    );
  }

  if (!orderDetails) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 justify-center items-center px-6">
        <View className="w-32 h-32 bg-gray-200 rounded-full items-center justify-center mb-6">
          <Icon name="error-outline" size={64} color="#9ca3af" />
        </View>
        <Text className="text-gray-800 text-2xl font-bold mb-2">Order Not Found</Text>
        <Text className="text-gray-600 text-center mb-8">
          We couldn't find the details for this order.
        </Text>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="bg-indigo-600 px-8 py-4 rounded-2xl"
        >
          <Text className="text-white font-bold text-lg">Go Back</Text>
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
          <View className="flex-1">
            <Text className="text-white text-xl font-bold">Order Details</Text>
            <Text className="text-white/80 text-sm">
              #{orderDetails._id?.substring(orderDetails._id.length - 8).toUpperCase() || 'N/A'}
            </Text>
          </View>
          <TouchableOpacity onPress={onRefresh}>
            <Icon name="refresh" size={28} color="white" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#6366f1']}
            tintColor="#6366f1"
          />
        }
      >
        {/* Order Status Card */}
        <View className="bg-white rounded-2xl p-4 mb-4">
          <View className="flex-row justify-between items-center mb-3">
            <View>
              <Text className="text-gray-800 font-bold text-lg">Order Status</Text>
              <Text className="text-gray-600 text-sm">
                Placed on {formatDate(orderDetails.createdAt)}
              </Text>
            </View>
            <View className={`px-4 py-2 rounded-full ${getStatusColor(orderDetails.status)}`}>
              <View className="flex-row items-center">
                <Icon name={getStatusIcon(orderDetails.status)} size={18} color="currentColor" />
                <Text className="ml-2 font-semibold capitalize">
                  {orderDetails.status || 'Pending'}
                </Text>
              </View>
            </View>
          </View>

          <View className="border-t border-gray-100 pt-3">
            <View className="flex-row justify-between mb-2">
              <Text className="text-gray-600">Payment Status:</Text>
              <Text className={`font-semibold ${getPaymentStatusColor(orderDetails.paymentInfo?.status)}`}>
                {orderDetails.paymentInfo?.status || 'N/A'}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-gray-600">Payment Method:</Text>
              <Text className="text-gray-800 font-medium">
                {orderDetails.paymentMethod || 'N/A'}
              </Text>
            </View>
          </View>
        </View>

        {/* Order Progress Timeline */}
        {renderOrderStatusTimeline()}

        {/* Order Items */}
        <View className="bg-white rounded-2xl p-4 mb-4">
          <Text className="text-gray-800 font-bold text-lg mb-4">Order Items</Text>
          
          {orderDetails.cartItems && orderDetails.cartItems.length > 0 ? (
            orderDetails.cartItems.map((cartItem, index) => {
              const productData = getProductData(cartItem);
              return (
                <View key={index} className="flex-row items-center mb-4 last:mb-0">
                  <View className="w-12 h-12 bg-gray-100 rounded-xl items-center justify-center">
                                        <Text className="text-lg">📦</Text>
                                      </View>
                  <View className="flex-1 ml-4">
                    <Text className="text-gray-800 font-medium" numberOfLines={2}>
                      {productData.name}
                    </Text>
                    <Text className="text-gray-500 text-sm">
                      ${productData.price.toFixed(2)} × {cartItem.quantity || 1}
                    </Text>
                  </View>
                  <Text className="text-gray-800 font-bold">
                    ${(productData.price * (cartItem.quantity || 1)).toFixed(2)}
                  </Text>
                </View>
              );
            })
          ) : (
            <Text className="text-gray-500 text-center py-4">No items found</Text>
          )}
        </View>

        {/* Shipping Address */}
        {orderDetails.shippingAddress && (
          <View className="bg-white rounded-2xl p-4 mb-4">
            <Text className="text-gray-800 font-bold text-lg mb-3">Shipping Address</Text>
            <View className="bg-gray-50 rounded-xl p-3">
              <Text className="text-gray-800 font-semibold text-base mb-1">
                {orderDetails.shippingAddress.name || 'Customer'}
              </Text>
              <Text className="text-gray-600">
                {orderDetails.shippingAddress.address || 'Address not provided'}
              </Text>
              <Text className="text-gray-600">
                {orderDetails.shippingAddress.city || ''} {orderDetails.shippingAddress.state || ''}
              </Text>
              <Text className="text-gray-600">
                {orderDetails.shippingAddress.country || ''} {orderDetails.shippingAddress.postalCode || ''}
              </Text>
              {orderDetails.shippingAddress.phoneNumber && (
                <Text className="text-gray-600 mt-1">
                  📞 {orderDetails.shippingAddress.phoneNumber}
                </Text>
              )}
            </View>
          </View>
        )}

        {/* Order Summary */}
        <View className="bg-white rounded-2xl p-4 mb-4">
          <Text className="text-gray-800 font-bold text-lg mb-3">Order Summary</Text>
          
          <View className="space-y-2">
            <View className="flex-row justify-between">
              <Text className="text-gray-600">Subtotal ({orderDetails.cartItems?.length || 0} items):</Text>
              <Text className="text-gray-800">${orderDetails.itemsPrice?.toFixed(2) || '0.00'}</Text>
            </View>
            
            <View className="flex-row justify-between">
              <Text className="text-gray-600">Shipping:</Text>
              <Text className="text-gray-800">${orderDetails.shippingPrice?.toFixed(2) || '0.00'}</Text>
            </View>
            
            <View className="flex-row justify-between">
              <Text className="text-gray-600">Tax:</Text>
              <Text className="text-gray-800">${orderDetails.taxPrice?.toFixed(2) || '0.00'}</Text>
            </View>
            
            <View className="border-t border-gray-200 pt-2">
              <View className="flex-row justify-between">
                <Text className="text-gray-800 font-bold text-lg">Total:</Text>
                <Text className="text-gray-800 font-bold text-lg">
                  ${orderDetails.totalPrice?.toFixed(2) || '0.00'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View className="space-y-3">
          <TouchableOpacity
            onPress={handleTrackOrder}
            className="bg-indigo-600 py-4 rounded-2xl"
          >
            <Text className="text-white font-bold text-center text-lg">Track Order</Text>
          </TouchableOpacity>

          <View className="flex-row space-x-3">
            <TouchableOpacity
              onPress={handleContactSupport}
              className="flex-1 bg-gray-200 mt-2 py-4 rounded-2xl"
            >
              <Text className="text-gray-800 font-semibold text-center">Contact Support</Text>
            </TouchableOpacity>

            {orderDetails.status?.toLowerCase() === 'delivered' && (
              <TouchableOpacity
                onPress={handleReorder}
                className="flex-1 bg-green-600 py-4 rounded-2xl"
              >
                <Text className="text-white font-semibold text-center">Reorder</Text>
              </TouchableOpacity>
            )}
          </View>

          {(orderDetails.status?.toLowerCase() === 'pending' || 
            orderDetails.status?.toLowerCase() === 'processing') && (
            <TouchableOpacity
              onPress={handleCancelOrder}
              className="bg-red-100 py-4 mt-2 rounded-2xl border border-red-200"
            >
              <Text className="text-red-600 font-semibold text-center">Cancel Order</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default OrderDetailsScreen;