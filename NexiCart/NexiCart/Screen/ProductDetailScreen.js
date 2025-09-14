import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  Animated,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useCartStore } from '../Stores/CartStore';
import { useAuthStore } from '../Stores/authStore';
import LinearGradient from 'react-native-linear-gradient';

const { width, height } = Dimensions.get('window');

const ProductDetailScreen = ({ route, navigation }) => {
  const { product } = route.params;
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore(state => state.addItem);
  const { token } = useAuthStore();

  // Animations
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem(product);
    }
    navigation.goBack();
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Icon key={i} name="star" size={16} color="#fbbf24" />);
    }

    if (hasHalfStar) {
      stars.push(<Icon key="half" name="star-half" size={16} color="#fbbf24" />);
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Icon key={`empty-${i}`} name="star-border" size={16} color="#d1d5db" />);
    }

    return stars;
  };

  const originalPrice = product.discount
    ? (product.price / (1 - product.discount / 100)).toFixed(0)
    : null;

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-normal  px-4 py-4 bg-white shadow-sm">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="bg-gray-100 p-3 mr-10 rounded-2xl"
        >
          <Icon name="arrow-back" size={24} color="#374151" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-gray-800">Product Details</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Product Image */}
        <Animated.View
          style={{ transform: [{ scale: scaleAnim }], opacity: fadeAnim }}
          className="relative"
        >
          <Image
            source={{ uri: product.images?.[0]?.url }}
            style={{ width, height: height * 0.4 }}
            resizeMode="cover"
          />

          {/* Discount Badge */}
          {product.discount && (
            <View className="absolute top-4 left-4 bg-red-500 px-3 py-2 rounded-2xl">
              <Text className="text-white font-bold text-sm">
                -{product.discount}% OFF
              </Text>
            </View>
          )}

          {/* Stock Status */}
          <View className={`absolute top-4 right-4 px-3 py-2 rounded-2xl ${product.stock > 0 ? 'bg-green-500' : 'bg-red-500'}`}>
            <Text className="text-white font-bold text-sm">
              {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
            </Text>
          </View>
        </Animated.View>

        {/* Product Info */}
        <Animated.View style={{ opacity: fadeAnim }} className="px-4 py-6">
          {/* Category */}
          <Text className="text-indigo-500 text-sm font-semibold uppercase tracking-wider mb-2">
            {typeof product.category === "string" ? product.category : product.category?.category}
          </Text>

          {/* Product Name */}
          <Text className="text-3xl font-bold text-gray-800 mb-4">
            {product.name}
          </Text>

          {/* Rating & Reviews */}
          <View className="flex-row items-center mb-6">
            <View className="flex-row items-center mr-4">
              {renderStars(product.rating)}
              <Text className="ml-2 text-gray-600 font-medium">
                {product.rating}
              </Text>
            </View>
            <Text className="text-gray-500">({product.numReviews} reviews)</Text>
          </View>

          {/* Price */}
          <View className="flex-row items-center mb-6">
            <Text className="text-4xl font-bold text-indigo-600 mr-3">
              ${product.price}
            </Text>
            {originalPrice && (
              <Text className="text-xl text-gray-400 line-through">
                ₹{originalPrice}
              </Text>
            )}
          </View>

          {/* Description */}
          <Text className="text-gray-700 text-lg leading-relaxed mb-6">
            {product.description}
          </Text>

          {/* Features */}
          {product.features && (
            <View className="mb-6">
              <Text className="text-xl font-bold text-gray-800 mb-4">
                Key Features
              </Text>
              <View className="flex-row flex-wrap">
                {product.features.map((feature, index) => (
                  <View
                    key={index}
                    className="bg-indigo-50 px-4 py-2 rounded-2xl mr-2 mb-2"
                  >
                    <Text className="text-indigo-600 font-medium">✓ {feature}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Quantity Selector */}
          <View className="mb-6">
            <Text className="text-xl font-bold text-gray-800 mb-4">Quantity</Text>
            <View className="flex-row items-center">
              <View className="flex-row items-center bg-gray-100 rounded-2xl">
                <TouchableOpacity
                  onPress={() => quantity > 1 && setQuantity(quantity - 1)}
                  className="p-4"
                >
                  <Icon name="remove" size={24} color="#6366f1" />
                </TouchableOpacity>
                <Text className="mx-6 text-2xl font-bold text-gray-800 min-w-[40px] text-center">
                  {quantity}
                </Text>
                <TouchableOpacity
                  onPress={() => setQuantity(quantity + 1)}
                  className="p-4"
                >
                  <Icon name="add" size={24} color="#6366f1" />
                </TouchableOpacity>
              </View>
              <Text className="ml-4 text-lg text-gray-600">
                Total:{' '}
                <Text className="font-bold text-indigo-600">
                  ${(product.price * quantity).toFixed(2)}
                </Text>
              </Text>
            </View>
          </View>

          {/* Shipping Info */}
          <View className="bg-green-50 p-4 rounded-2xl mb-6">
            <View className="flex-row items-center">
              <Icon name="local-shipping" size={24} color="#10b981" />
              <View className="ml-3">
                <Text className="text-green-800 font-semibold text-lg">Free Shipping</Text>
                <Text className="text-green-600">
                  On orders over $100 • Estimated delivery: 3-5 days
                </Text>
              </View>
            </View>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View className="bg-white border-t border-gray-200 px-4 py-6">
        <View className="flex-row space-x-3">
          {/* Add to Cart Button */}
          {product.stock ? (
            <TouchableOpacity
              onPress={handleAddToCart}
              className="flex-3 rounded-2xl overflow-hidden"
              style={{ flex: 3 }}
            >
              <LinearGradient
                colors={['#6366f1', '#8b5cf6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                className="py-4 items-center"
              >
                <View className="flex-row items-center justify-center">
                  <Icon name="add-shopping-cart" size={24} color="white" />
                  <Text className="font-bold text-lg ml-2 text-white">
                    Add {quantity} to Cart
                  </Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              disabled
              className="flex-3 py-4 rounded-2xl items-center bg-gray-300"
              style={{ flex: 3 }}
            >
              <View className="flex-row items-center">
                <Icon name="add-shopping-cart" size={24} color="#9ca3af" />
                <Text className="font-bold text-lg ml-2 text-gray-500">
                  Out of Stock
                </Text>
              </View>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

export default ProductDetailScreen;
