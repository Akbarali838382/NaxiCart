import React from 'react';
import { View, Text, TouchableOpacity, Dimensions, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useCartStore } from '../Stores/CartStore';
import LinearGradient from 'react-native-linear-gradient';

const { width } = Dimensions.get('window');
const cardWidth = (width - 48) / 2; // 48 = total margin

const ProductCard = ({ product, onPress }) => {
  const addItem = useCartStore(state => state.addItem);

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addItem(product);
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      className="bg-white rounded-3xl mx-2 mb-4 overflow-hidden"
      style={{
        width: cardWidth,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 6,
      }}
    >
      {/* Product Image */}
      <View className="relative">
        <Image
          source={{ uri: product.images?.[0]?.url }}
          className="w-full h-40 bg-gray-100"
          resizeMode="cover"
        />

        {/* Discount Badge */}
        {product.discount > 0 && (
          <View className="absolute top-3 left-3 bg-red-500 px-2 py-1 rounded-full shadow">
            <Text className="text-white text-xs font-bold">
              -{product.discount}%
            </Text>
          </View>
        )}

        {/* Favorite Button */}
        <TouchableOpacity
          className="absolute top-3 right-3 bg-white rounded-full p-2 shadow"
        >
          <Icon name="favorite-border" size={18} color="#ef4444" />
        </TouchableOpacity>

        {/* Out of Stock Overlay */}
        {product.stock <= 0 && (
          <View className="absolute inset-0 bg-black/50 items-center justify-center">
            <Text className="text-white font-bold text-base">Out of Stock</Text>
          </View>
        )}
      </View>

      {/* Product Details */}
      <View className="p-3">
        {/* Category */}
        <Text className="text-gray-500 text-xs uppercase tracking-wide mb-1">
          {typeof product.category === 'string'
            ? product.category
            : product.category?.name}
        </Text>

        {/* Product Name */}
        <Text
          className="font-bold text-gray-800 text-sm leading-5 mb-2"
          numberOfLines={2}
        >
          {product.name}
        </Text>

        {/* Price & Rating */}
        <View className="flex-row items-center justify-between mb-3">
          <View>
            <Text className="font-bold text-lg text-indigo-600">
              ${product.price}
            </Text>
            {product.originalPrice && (
              <Text className="text-gray-400 text-xs line-through">
                ${product.originalPrice}
              </Text>
            )}
          </View>

          {product.rating && (
            <View className="flex-row items-center bg-gray-100 px-2 py-1 rounded-lg">
              <Icon name="star" size={14} color="#facc15" />
              <Text className="ml-1 text-xs font-semibold text-gray-700">
                {product.rating}
              </Text>
            </View>
          )}
        </View>

        {/* Add to Cart Button */}
        <TouchableOpacity
          onPress={handleAddToCart}
          disabled={product.stock <= 0}
          className="rounded-2xl overflow-hidden"
        >
          {product.stock > 0 ? (
            <LinearGradient
              colors={['#6366f1', '#9333ea']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                paddingVertical: 8,
                paddingHorizontal: 16,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 12
              }}
            >
              <Icon name="add-shopping-cart" size={16} color="white" />
              <Text className="font-semibold ml-1 text-sm text-white">
                Add to Cart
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

export default ProductCard;
