// screens/AddAddressScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useAddressStore } from "../Stores/addressStore";

const AddAddressScreen = ({ navigation, route }) => {
  // Check if we're editing an existing address
  const editingAddress = route?.params?.address;
  const isEditing = !!editingAddress;

    const { addAddress, updateAddress } = useAddressStore();

  const [formData, setFormData] = useState({
    type: editingAddress?.type || 'Home',
    name: editingAddress?.name || '',
    phone: editingAddress?.phone || '',
    address: editingAddress?.address || '',
    city: editingAddress?.city || '',
    state: editingAddress?.state || '',
    zipCode: editingAddress?.zipCode || '',
    country: editingAddress?.country || 'United States',
    isDefault: editingAddress?.isDefault || false,
  });

  const [errors, setErrors] = useState({});

  const addressTypes = [
    { key: 'Home', icon: 'home', color: 'bg-blue-100', iconColor: '#2563eb' },
    { key: 'Work', icon: 'work', color: 'bg-green-100', iconColor: '#059669' },
    { key: 'Other', icon: 'location-on', color: 'bg-purple-100', iconColor: '#9333ea' },
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }

    if (!formData.state.trim()) {
      newErrors.state = 'State is required';
    }

    if (!formData.zipCode.trim()) {
      newErrors.zipCode = 'ZIP code is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

 const handleSave = () => {
  if (!validateForm()) {
    Alert.alert('Error', 'Please fill in all required fields');
    return;
  }

  const newAddress = {
    id: editingAddress?.id || Date.now(),
    ...formData,
  };

  // ✅ Send new address back to AddressesScreen
  if (isEditing) {
   updateAddress(newAddress)
  } else {
    addAddress(newAddress)
  }
  navigation.goBack()
};


  const renderInput = (placeholder, value, onChangeText, fieldName, icon, keyboardType = 'default', multiline = false) => (
    <View className="mb-4">
      <Text className="text-gray-700 font-semibold mb-2">{placeholder}</Text>
      <View className={`bg-white rounded-2xl p-4 flex-row items-center shadow-sm ${errors[fieldName] ? 'border-2 border-red-300' : ''}`}>
        <Icon name={icon} size={24} color="#9ca3af" />
        <TextInput
          className={`flex-1 ml-3 text-gray-800 text-lg ${multiline ? 'h-16' : ''}`}
          placeholder={`Enter ${placeholder.toLowerCase()}`}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
        />
      </View>
      {errors[fieldName] && (
        <Text className="text-red-500 text-sm mt-1 ml-2">{errors[fieldName]}</Text>
      )}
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
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
            <Icon name="arrow-back" size={28} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-xl font-bold flex-1">
            {isEditing ? 'Edit Address' : 'Add New Address'}
          </Text>
          <TouchableOpacity onPress={handleSave}>
            <Text className="text-white font-semibold text-lg">Save</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView className="flex-1 px-4 py-6">
        {/* Address Type Selection */}
        <Text className="text-gray-700 font-semibold mb-3">Address Type</Text>
        <View className="flex-row mb-6 space-x-3">
          {addressTypes.map((type) => (
            <TouchableOpacity
              key={type.key}
              onPress={() => handleInputChange('type', type.key)}
              className={`flex-1 p-4 rounded-2xl items-center ${
                formData.type === type.key ? 'bg-indigo-100 border-2 border-indigo-600' : 'bg-white border-2 border-gray-200'
              } shadow-sm`}
            >
              <View className={`w-12 h-12 ${type.color} rounded-xl items-center justify-center mb-2`}>
                <Icon 
                  name={type.icon} 
                  size={24} 
                  color={formData.type === type.key ? '#6366f1' : type.iconColor} 
                />
              </View>
              <Text className={`font-semibold ${
                formData.type === type.key ? 'text-indigo-600' : 'text-gray-700'
              }`}>
                {type.key}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Form Fields */}
        {renderInput('Full Name', formData.name, (value) => handleInputChange('name', value), 'name', 'person')}
        
        {renderInput('Phone Number', formData.phone, (value) => handleInputChange('phone', value), 'phone', 'phone', 'phone-pad')}
        
        {renderInput('Street Address', formData.address, (value) => handleInputChange('address', value), 'address', 'home', 'default', true)}
        
        <View className="flex-row space-x-3">
          <View className="flex-1">
            {renderInput('City', formData.city, (value) => handleInputChange('city', value), 'city', 'location-city')}
          </View>
          <View className="flex-1">
            {renderInput('State', formData.state, (value) => handleInputChange('state', value), 'state', 'map')}
          </View>
        </View>
        
        <View className="flex-row space-x-3">
          <View className="flex-1">
            {renderInput('ZIP Code', formData.zipCode, (value) => handleInputChange('zipCode', value), 'zipCode', 'markunread-mailbox', 'numeric')}
          </View>
          <View className="flex-1">
            {renderInput('Country', formData.country, (value) => handleInputChange('country', value), 'country', 'public')}
          </View>
        </View>

        {/* Set as Default */}
        <TouchableOpacity 
          onPress={() => handleInputChange('isDefault', !formData.isDefault)}
          className="bg-white rounded-2xl p-4 mb-6 flex-row items-center justify-between shadow-sm"
        >
          <View className="flex-row items-center">
            <Icon name="bookmark" size={24} color="#6366f1" />
            <View className="ml-3">
              <Text className="text-gray-800 font-semibold text-lg">Set as Default Address</Text>
              <Text className="text-gray-600 text-sm">Use this address for future orders</Text>
            </View>
          </View>
          <View className={`w-6 h-6 rounded-full border-2 items-center justify-center ${
            formData.isDefault ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300'
          }`}>
            {formData.isDefault && (
              <Icon name="check" size={16} color="white" />
            )}
          </View>
        </TouchableOpacity>

    

        {/* Action Buttons */}
        <View className="space-y-3 mb-8">
          <TouchableOpacity 
            onPress={handleSave}
            className="bg-indigo-600 rounded-2xl py-4 items-center shadow-lg"
          >
            <Text className="text-white font-bold text-lg">
              {isEditing ? 'Update Address' : 'Save Address'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => navigation.goBack()}
            className="bg-white border-2 border-indigo-600 rounded-2xl py-4 items-center"
          >
            <Text className="text-indigo-600 font-bold text-lg">Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default AddAddressScreen;