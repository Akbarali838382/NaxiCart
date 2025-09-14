// screens/CheckoutScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Alert,
  Animated,
  ActivityIndicator,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useCartStore } from '../Stores/CartStore';
import { useOrderStore } from '../Stores/orderStore';
import { useAuthStore } from '../Stores/authStore';
import LinearGradient from 'react-native-linear-gradient';
import { useAddressStore } from "../Stores/addressStore";
import { useStripe } from '@stripe/stripe-react-native';
import axios from 'axios';

let API_BASE_URL =  __DEV__
  ? Platform.OS === "android"
    ? "http://10.0.2.2:8080/api/v1" // for Android Emulator
    : `http://${LOCAL_PC_IP}:8080/api/v1` // for real device (Android/iOS)
  : "https://naxicart-production.up.railway.app/api/v1";

const CheckoutScreen = ({ navigation }) => {
  const { items, total, clearCart } = useCartStore();
  const { createOrder,processPayment, loading: orderLoading } = useOrderStore();
  const stripe = useStripe();
  const { token } = useAuthStore();
    const { addresses } = useAddressStore();
  
  const [selectedPayment, setSelectedPayment] = useState('cod'); // Default to Cash on Delivery
 const [selectedAddress, setSelectedAddress] = useState(
    addresses.findIndex((a) => a.isDefault) || 0
  );
  const [promoCode, setPromoCode] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(50)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);



  const paymentMethods = [
    { 
      id: 'cod', 
      name: 'Cash on Delivery', 
      icon: 'local-atm', 
      details: 'Pay when you receive',
      color: '#22c55e'
    },
    { 
      id: 'online', 
      name: 'Online Payment', 
      icon: 'credit-card', 
      details: 'Pay now securely',
      color: '#6366f1'
    },
  ];

  const shippingCost = total > 100 ? 0 : 9.99;
  const tax = total * 0.08;
  const finalTotal = total + shippingCost + tax - promoDiscount;

  const applyPromoCode = () => {
    const validCodes = {
      'WELCOME10': total * 0.1,
      'SAVE20': total * 0.2,
      'FIRST15': total * 0.15,
    };

    if (validCodes[promoCode.toUpperCase()]) {
      setPromoDiscount(validCodes[promoCode.toUpperCase()]);
      Alert.alert('Success!', `Promo code applied! You saved $${validCodes[promoCode.toUpperCase()].toFixed(2)}`);
    } else {
      Alert.alert('Invalid Code', 'Please enter a valid promo code.');
    }
  };

  const processOrder = async () => {
  if (!token) {
    Alert.alert('Error', 'Please login to place an order');
    return;
  }

  if (selectedPayment === 'online') {
    try {
      // Step 1: Create PaymentIntent via backend
      const { data } = await axios.post(
        `${API_BASE_URL}/orders/payments`,
        { amount: Math.round(finalTotal * 100), }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const clientSecret = data.clientSecret;

      // Step 2: Present Payment Sheet
      const initSheet = await stripe.initPaymentSheet({
        paymentIntentClientSecret: clientSecret,
        merchantDisplayName: 'NaxiCart',
      });

      if (initSheet.error) {
        Alert.alert('Error', initSheet.error.message);
        return;
      }

      const presentSheet = await stripe.presentPaymentSheet({
        clientSecret,
      });

      if (presentSheet.error) {
        Alert.alert('Payment Failed', presentSheet.error.message);
        return;
      }

      // Step 3: Notify backend via processPayment
      const paymentRes = await processPayment({ clientSecret }, token);

      if (paymentRes.success) {
        // Step 4: Create Order
        const orderData = {
          cartItems: items.map(item => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            product: item.id,
          })),
          totalPrice: finalTotal,
          shippingAddress: addresses[selectedAddress],
          paymentMethod: 'ONLINE',
        };

        const result = await createOrder(orderData, token);

        if (result.success) {
          clearCart();
          Alert.alert('✅ Payment Success', 'Your order has been placed!');
          navigation.navigate('Orders');
        }
      }

    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Payment failed. Please try again.');
    }
  } else {
    // COD flow (same as before)
    const orderData = {
      cartItems: items.map(item => ({
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        product: item.id,
      })),
      totalPrice: finalTotal,
      shippingAddress: addresses[selectedAddress],
      paymentMethod: 'COD',
    };

    const result = await createOrder(orderData, token);
    if (result.success) {
      clearCart();
      Alert.alert('Order Placed (COD)', 'You can pay when delivered.');
      navigation.navigate('Orders');
    }
  }
};

  if (items.length === 0) {
    navigation.navigate('Cart');
    return null;
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-4 py-4 flex-row items-center shadow-sm">
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
          className="mr-4 p-2"
        >
          <Icon name="arrow-back" size={24} color="#374151" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-gray-800 flex-1">
          Checkout
        </Text>
        <View className="bg-indigo-100 px-3 py-2 rounded-xl">
          <Text className="text-indigo-600 font-semibold text-sm">
            {items.length} items
          </Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Animated.View 
          style={{ 
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          {/* Order Summary */}
          <View className="bg-white mx-4 mt-4 rounded-3xl p-4 shadow-sm">
            <Text className="text-lg font-bold text-gray-800 mb-4">
              Order Summary
            </Text>
            {items.slice(0, 3).map((item, index) => (
              <View key={item.id} className="flex-row items-center mb-3">
                <View className="w-12 h-12 bg-gray-100 rounded-xl items-center justify-center">
                  <Text className="text-lg">📦</Text>
                </View>
                <View className="flex-1 ml-3">
                  <Text className="font-medium text-gray-800" numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text className="text-gray-500 text-sm">
                    Qty: {item.quantity} × ${item.price}
                  </Text>
                </View>
                <Text className="font-bold text-indigo-600">
                  ${(item.price * item.quantity).toFixed(2)}
                </Text>
              </View>
            ))}
            {items.length > 3 && (
              <Text className="text-gray-500 text-center py-2">
                +{items.length - 3} more items
              </Text>
            )}
          </View>

          {/* Delivery Address */}
          <View className="bg-white mx-4 mt-4 rounded-3xl p-4 shadow-sm">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-bold text-gray-800">
                Delivery Address
              </Text>
              <TouchableOpacity onPress={()=>navigation.navigate('AddAddress')}>
                <Text className="text-indigo-500 font-semibold">Add New</Text>
              </TouchableOpacity>
            </View>

            {addresses.map((address, index) => (
              <TouchableOpacity
                key={address.id}
                onPress={() => setSelectedAddress(index)}
                className={`p-4 rounded-2xl border-2 mb-3 ${
                  selectedAddress === index 
                    ? 'border-indigo-500 bg-indigo-50' 
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <View className="flex-row items-start justify-between">
                  <View className="flex-1">
                    <View className="flex-row items-center mb-2">
                      <Icon name="location-on" size={16} color="#6366f1" />
                      <Text className="font-bold text-gray-800 ml-1">
                        {address.type}
                      </Text>
                      {address.isDefault && (
                        <View className="bg-green-100 px-2 py-1 rounded-lg ml-2">
                          <Text className="text-green-600 text-xs font-semibold">
                            Default
                          </Text>
                        </View>
                      )}
                    </View>
                    <Text className="font-medium text-gray-800 mb-1">
                      {address.name}
                    </Text>
                    <Text className="text-gray-600 text-sm leading-relaxed">
                      {address.address}, {address.city}
                    </Text>
                    <Text className="text-gray-500 text-sm mt-1">
                      {address.phone}
                    </Text>
                  </View>
                  {selectedAddress === index && (
                    <Icon name="check-circle" size={24} color="#10b981" />
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Payment Method */}
          <View className="bg-white mx-4 mt-4 rounded-3xl p-4 shadow-sm">
            <Text className="text-lg font-bold text-gray-800 mb-4">
              Payment Method
            </Text>

            {paymentMethods.map((method) => (
              <TouchableOpacity
                key={method.id}
                onPress={() => setSelectedPayment(method.id)}
                className={`flex-row items-center p-4 rounded-2xl border-2 mb-3 ${
                  selectedPayment === method.id 
                    ? 'border-indigo-500 bg-indigo-50' 
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <View className="w-12 h-12 bg-white rounded-xl items-center justify-center shadow-sm">
                  <Icon name={method.icon} size={24} color={method.color} />
                </View>
                <View className="flex-1 ml-3">
                  <Text className="font-bold text-gray-800">
                    {method.name}
                  </Text>
                  <Text className="text-gray-500 text-sm">
                    {method.details}
                  </Text>
                  {method.id === 'cod' && (
                    <Text className="text-green-600 text-xs font-medium mt-1">
                      No advance payment required
                    </Text>
                  )}
                </View>
                {selectedPayment === method.id && (
                  <Icon name="radio-button-checked" size={24} color="#6366f1" />
                )}
                {selectedPayment !== method.id && (
                  <Icon name="radio-button-unchecked" size={24} color="#d1d5db" />
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Promo Code */}
          <View className="bg-white mx-4 mt-4 rounded-3xl p-4 shadow-sm">
            <Text className="text-lg font-bold text-gray-800 mb-4">
              Promo Code
            </Text>
            <View className="flex-row items-center">
              <TextInput
                value={promoCode}
                onChangeText={setPromoCode}
                placeholder="Enter promo code"
                className="flex-1 bg-gray-100 px-4 py-3 rounded-2xl text-gray-800"
                placeholderTextColor="#9ca3af"
              />
              <TouchableOpacity
                onPress={applyPromoCode}
                className="bg-indigo-500 px-6 py-3 rounded-2xl ml-3"
              >
                <Text className="text-white font-semibold">Apply</Text>
              </TouchableOpacity>
            </View>
            {promoDiscount > 0 && (
              <View className="bg-green-50 p-3 rounded-2xl mt-3 flex-row items-center">
                <Icon name="check-circle" size={20} color="#10b981" />
                <Text className="text-green-700 font-medium ml-2">
                  Promo code applied! You saved ${promoDiscount.toFixed(2)}
                </Text>
              </View>
            )}
          </View>

          {/* Price Breakdown */}
          <View className="bg-white mx-4 mt-4 rounded-3xl p-4 shadow-sm">
            <Text className="text-lg font-bold text-gray-800 mb-4">
              Price Details
            </Text>
            
            <View className="space-y-3">
              <View className="flex-row justify-between items-center">
                <Text className="text-gray-600">Subtotal ({items.length} items):</Text>
                <Text className="font-semibold">${total.toFixed(2)}</Text>
              </View>
              
              <View className="flex-row justify-between items-center">
                <Text className="text-gray-600">Shipping:</Text>
                <Text className={`font-semibold ${shippingCost === 0 ? 'text-green-600' : ''}`}>
                  {shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}
                </Text>
              </View>
              
              <View className="flex-row justify-between items-center">
                <Text className="text-gray-600">Tax:</Text>
                <Text className="font-semibold">${tax.toFixed(2)}</Text>
              </View>
              
              {promoDiscount > 0 && (
                <View className="flex-row justify-between items-center">
                  <Text className="text-gray-600">Promo Discount:</Text>
                  <Text className="font-semibold text-green-600">
                    -${promoDiscount.toFixed(2)}
                  </Text>
                </View>
              )}
              
              <View className="border-t border-gray-200 pt-3">
                <View className="flex-row justify-between items-center">
                  <Text className="text-xl font-bold text-gray-800">Total:</Text>
                  <Text className="text-2xl font-bold text-indigo-600">
                    ${finalTotal.toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View className="h-20" />
        </Animated.View>
      </ScrollView>

      {/* Bottom Action */}
      <View className="bg-white border-t border-gray-200 px-4 py-6">
        <TouchableOpacity
          onPress={processOrder}
          disabled={isProcessing || orderLoading}
          className="rounded-2xl overflow-hidden"
        >
          {(isProcessing || orderLoading) ? (
            <View className="flex-row items-center justify-center py-4 bg-gray-300">
              <ActivityIndicator size={24} color="#9ca3af" />
              <Text className="text-gray-500 font-bold text-lg ml-2">
                {selectedPayment === 'cod' ? 'Placing Order...' : 'Processing Payment...'}
              </Text>
            </View>
          ) : (
            <LinearGradient
              colors={selectedPayment === 'cod' ? ['#22c55e', '#059669'] : ['#6366f1', '#9333ea']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              className="py-4 flex-row items-center justify-center"
            >
              <Icon 
                name={selectedPayment === 'cod' ? 'local-atm' : 'lock'} 
                size={24} 
                color="white" 
              />
              <Text className="text-white font-bold text-lg ml-2">
                {selectedPayment === 'cod' ? 'Place Order (COD)' : 'Pay Now'} • ${finalTotal.toFixed(2)}
              </Text>
            </LinearGradient>
          )}
        </TouchableOpacity>

        <View className="flex-row items-center justify-center mt-3">
          <Icon name="security" size={16} color="#10b981" />
          <Text className="text-green-600 text-sm ml-1">
            {selectedPayment === 'cod' ? 'Pay safely when delivered' : 'Your payment information is secure'}
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default CheckoutScreen;