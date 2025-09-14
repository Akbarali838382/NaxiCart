// screens/CartScreen.js
import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useCartStore } from '../Stores/CartStore';
import CartItem from '../Components/CardItem';
import LinearGradient from 'react-native-linear-gradient';

const CartScreen = ({ navigation }) => {
  const { items, total, clearCart } = useCartStore();
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  const EmptyCart = () => (
    <View className="flex-1 items-center justify-center px-4">
      <Animated.View 
        style={{ opacity: fadeAnim }}
        className="items-center"
      >
        <View className="bg-gray-100 p-8 rounded-full mb-6">
          <Icon name="shopping-cart" size={80} color="#9ca3af" />
        </View>
        <Text className="text-3xl font-bold text-gray-800 mb-3">
          Your cart is empty
        </Text>
        <Text className="text-gray-600 text-center mb-8 text-lg">
          Looks like you haven't added anything to your cart yet.
          Start shopping to fill it up!
        </Text>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="bg-indigo-500 px-8 py-4 rounded-2xl shadow-lg"
        >
          <Text className="text-white font-bold text-lg">
            Start Shopping
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );

  if (items.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="bg-white px-4 py-4 flex-row items-center shadow-sm">
          <TouchableOpacity 
            onPress={() => navigation.goBack()}
            className="mr-4 p-2"
          >
            <Icon name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-gray-800">Shopping Cart</Text>
        </View>
        <EmptyCart />
      </SafeAreaView>
    );
  }

  const shippingCost = total > 100 ? 0 : 9.99;
  const tax = total * 0.08;
  const finalTotal = total + shippingCost + tax;

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-4 py-4 flex-row items-center justify-between shadow-sm">
        <View className="flex-row items-center">
          <TouchableOpacity 
            onPress={() => navigation.goBack()}
            className="mr-4 p-2"
          >
            <Icon name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-gray-800">
            Cart ({items.length} {items.length === 1 ? 'item' : 'items'})
          </Text>
        </View>
        <TouchableOpacity 
          onPress={clearCart}
          className="bg-red-50 px-3 py-2 rounded-xl"
        >
          <Text className="text-red-500 font-semibold">Clear All</Text>
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-4 py-4">
        <Animated.View style={{ opacity: fadeAnim }}>
          {items.map(item => (
            <CartItem key={item._id} item={item} />
          ))}
        </Animated.View>

        {/* Promo Code Section */}
        <View className="bg-white rounded-3xl p-4 mb-4">
          <View className="flex-row items-center">
            <Icon name="local-offer" size={24} color="#6366f1" />
            <Text className="flex-1 ml-3 text-gray-800 font-medium">
              Have a promo code?
            </Text>
            <TouchableOpacity className="bg-indigo-50 px-4 py-2 rounded-xl">
              <Text className="text-indigo-500 font-semibold">Apply</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Checkout Section */}
      <View className="bg-white border-t border-gray-200 px-4 py-6">
        <View className="space-y-3 mb-6">
          <View className="flex-row justify-between items-center">
            <Text className="text-gray-600 text-base">Subtotal:</Text>
            <Text className="text-lg font-semibold">${total.toFixed(2)}</Text>
          </View>
          <View className="flex-row justify-between items-center">
            <Text className="text-gray-600 text-base">Shipping:</Text>
            <Text className={`text-lg font-semibold ${shippingCost === 0 ? 'text-green-600' : 'text-gray-800'}`}>
              {shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}
            </Text>
          </View>
          <View className="flex-row justify-between items-center">
            <Text className="text-gray-600 text-base">Tax:</Text>
            <Text className="text-lg font-semibold">${tax.toFixed(2)}</Text>
          </View>
          <View className="border-t border-gray-200 pt-3 flex-row justify-between items-center">
            <Text className="text-xl font-bold text-gray-800">Total:</Text>
            <Text className="text-2xl font-bold text-indigo-600">
              ${finalTotal.toFixed(2)}
            </Text>
          </View>
        </View>
        
        <TouchableOpacity
  onPress={() => navigation.navigate('Checkout')}
  className="rounded-2xl shadow-lg overflow-hidden"
>
  <LinearGradient
    colors={['#6366f1', '#8b5cf6']} // Indigo → Purple
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 0 }}
    className="py-4"
  >
    <Text className="text-white text-center font-bold text-lg">
      Proceed to Checkout →
    </Text>
  </LinearGradient>
</TouchableOpacity>

        
        <TouchableOpacity 
          onPress={() => navigation.navigate('Home')}
          className="mt-3 py-3"
        >
          <Text className="text-indigo-500 text-center font-semibold">
            Continue Shopping
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default CartScreen;