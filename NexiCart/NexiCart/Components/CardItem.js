import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useCartStore } from '../Stores/CartStore';

const CartItem = ({ item }) => {
  const { updateQuantity, removeItem } = useCartStore();

  return (
    <View className="bg-white rounded-3xl p-4 mb-4 flex-row shadow-lg">
      <Image
        source={{ uri: item.images?.[0]?.url }}
        className="w-24 h-24 rounded-2xl"
        resizeMode="cover"
      />

      <View className="flex-1 ml-4">
        <View className="flex-row justify-between items-start mb-2">
          <Text
            className="font-bold text-gray-800 text-lg flex-1 mr-2"
            numberOfLines={2}
          >
            {item.name}
          </Text>
          <TouchableOpacity
            onPress={() => removeItem(item._id)}
            className="p-1"
          >
            <Icon name="close" size={20} color="#ef4444" />
          </TouchableOpacity>
        </View>

        <Text className="text-gray-500 text-sm mb-3">
          ${item.price.toFixed(2)} each
        </Text>

        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center bg-gray-100 rounded-2xl">
            <TouchableOpacity
              onPress={() => updateQuantity(item._id, item.quantity - 1)}
              className="p-3"
            >
              <Icon name="remove" size={18} color="#6366f1" />
            </TouchableOpacity>
            <Text className="mx-4 font-bold text-lg min-w-[40px] text-center">
              {item.quantity}
            </Text>
            <TouchableOpacity
              onPress={() => updateQuantity(item._id, item.quantity + 1)}
              className="p-3"
            >
              <Icon name="add" size={18} color="#6366f1" />
            </TouchableOpacity>
          </View>

          <Text className="font-bold text-xl text-indigo-600">
            ${(item.price * item.quantity).toFixed(2)}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default CartItem;
