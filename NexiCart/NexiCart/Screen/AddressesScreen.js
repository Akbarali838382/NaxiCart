// screens/AddressesScreen.js
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useAddressStore } from "../Stores/addressStore";

const AddressesScreen = ({ navigation, route }) => {
  // Sample initial data
  const { addresses, removeAddress, setDefaultAddress } = useAddressStore();


  // delete address with alert
const deleteAddress = (addressId) => {
  Alert.alert(
    'Delete Address',
    'Are you sure you want to delete this address?',
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => removeAddress(addressId) },
    ]
  );
};

  // icon based on type
  const getAddressIcon = (type) => {
    switch (type.toLowerCase()) {
      case 'home':
        return 'home';
      case 'work':
        return 'work';
      default:
        return 'location-on';
    }
  };

  // render each card
  const renderAddressItem = ({ item }) => (
    <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
      <View className="flex-row justify-between items-start mb-3">
        <View className="flex-row items-center">
          <View className="w-10 h-10 bg-indigo-100 rounded-xl items-center justify-center mr-3">
            <Icon name={getAddressIcon(item.type)} size={20} color="#6366f1" />
          </View>
          <View>
            <Text className="text-gray-800 font-bold text-lg">{item.type}</Text>
            {item.isDefault && (
              <View className="bg-green-100 px-2 py-1 rounded-full mt-1">
                <Text className="text-green-800 text-xs font-semibold">
                  Default
                </Text>
              </View>
            )}
          </View>
        </View>

        <TouchableOpacity onPress={() => deleteAddress(item.id)} className="p-1">
          <Icon name="delete" size={24} color="#ef4444" />
        </TouchableOpacity>
      </View>

      <View className="mb-4">
        <Text className="text-gray-800 font-semibold text-base mb-1">
          {item.name}
        </Text>
        <Text className="text-gray-600 text-base">{item.address}</Text>
        <Text className="text-gray-600 text-base">{item.city}</Text>
        <Text className="text-gray-600 text-base">{item.phone}</Text>
      </View>

      <View className="flex-row space-x-3">
        <TouchableOpacity
          onPress={() => navigation.navigate('EditAddress', { address: item })}
          className="flex-1 bg-indigo-100 py-3 rounded-xl mr-2"
        >
          <Text className="text-indigo-600 font-semibold text-center">Edit</Text>
        </TouchableOpacity>

        {!item.isDefault && (
          <TouchableOpacity
            onPress={() => setDefaultAddress(item.id)}
            className="flex-1 bg-gray-100 py-3 rounded-xl"
          >
            <Text className="text-gray-700 font-semibold text-center">
              Set Default
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <LinearGradient
        colors={['#6366f1', '#9333ea']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        className="px-4 py-6"
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
              <Icon name="arrow-back" size={28} color="white" />
            </TouchableOpacity>
            <Text className="text-white text-xl font-bold">My Addresses</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('AddAddress')}
            className="bg-white/20 rounded-full p-2"
          >
            <Icon name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Content */}
      {addresses.length === 0 ? (
        // Empty State
        <View className="flex-1 items-center justify-center px-6">
          <View className="w-32 h-32 bg-gray-200 rounded-full items-center justify-center mb-6">
            <Icon name="location-off" size={64} color="#9ca3af" />
          </View>
          <Text className="text-gray-800 text-2xl font-bold mb-2">
            No Addresses Added
          </Text>
          <Text className="text-gray-600 text-center mb-8">
            Add your delivery addresses to make checkout faster and easier
          </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('AddAddress')}
            className="bg-indigo-600 px-8 py-4 rounded-2xl"
          >
            <Text className="text-white font-bold text-lg">Add Address</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="flex-1">
          {/* Add New Address Button */}
          <TouchableOpacity
            onPress={() => navigation.navigate('AddAddress')}
            className="bg-white mx-4 mt-4 p-4 rounded-2xl shadow-sm flex-row items-center"
          >
            <View className="w-12 h-12 bg-indigo-100 rounded-xl items-center justify-center mr-4">
              <Icon name="add" size={24} color="#6366f1" />
            </View>
            <Text className="text-indigo-600 font-semibold text-lg">
              Add New Address
            </Text>
          </TouchableOpacity>

          {/* Addresses List */}
          <FlatList
            data={addresses}
            renderItem={renderAddressItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
            showsVerticalScrollIndicator={false}
          />
        </View>
      )}
    </SafeAreaView>
  );
};

export default AddressesScreen;
