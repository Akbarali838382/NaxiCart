import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useAuthStore } from '../Stores/authStore';
import { launchImageLibrary } from 'react-native-image-picker';

const EditProfileScreen = ({ navigation }) => {
  const { user, updateProfile, uploadProfileImage, loading } = useAuthStore();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [uploadingImage, setUploadingImage] = useState(false);
  const [isFormChanged, setIsFormChanged] = useState(false);

  // Track form changes
  useEffect(() => {
    const hasChanges = 
      formData.name !== (user?.name || '') ||
      formData.email !== (user?.email || '') ||
      formData.phone !== (user?.phone || '');
    setIsFormChanged(hasChanges);
  }, [formData, user]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Name is required');
      return false;
    }
    if (!formData.email.trim()) {
      Alert.alert('Error', 'Email is required');
      return false;
    }
    
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return false;
    }
    
    // Phone validation (optional but if provided should be valid)
    if (formData.phone && formData.phone.length < 10) {
      Alert.alert('Error', 'Please enter a valid phone number');
      return false;
    }
    
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    
    if (!isFormChanged) {
      Alert.alert('Info', 'No changes to save');
      return;
    }

    try {
      const result = await updateProfile(formData);
      if (result.success) {
        Alert.alert(
          'Success', 
          'Profile updated successfully!',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        throw new Error(result.error || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Update error:', error);
      Alert.alert('Error', error.message || 'Failed to update profile');
    }
  };

  const handleImagePicker = async () => {
    try {
      setUploadingImage(true);
      const result = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.7,
        maxWidth: 800,
        maxHeight: 800,
      });

      if (!result.didCancel && result.assets && result.assets.length > 0) {
        const pickedImage = result.assets[0];
        console.log('Selected image for edit:', pickedImage);
        
        const response = await uploadProfileImage(pickedImage.uri);
        if (response.success) {
          Alert.alert('Success', 'Profile picture updated successfully!');
        } else {
          Alert.alert('Error', response.error || 'Failed to upload image');
        }
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('Error', 'Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCancel = () => {
    if (isFormChanged) {
      Alert.alert(
        'Discard Changes',
        'You have unsaved changes. Are you sure you want to go back?',
        [
          { text: 'Stay', style: 'cancel' },
          { 
            text: 'Discard', 
            style: 'destructive',
            onPress: () => navigation.goBack()
          },
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  const userInitials = (formData.name || 'User')
    .split(' ')
    .map((name) => name.charAt(0))
    .join('')
    .toUpperCase()
    .substring(0, 2);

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
          <TouchableOpacity onPress={handleCancel} className="mr-4">
            <Icon name="arrow-back" size={28} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-xl font-bold flex-1">Edit Profile</Text>
          <TouchableOpacity 
            onPress={handleSave}
            disabled={loading || !isFormChanged}
            className={`px-3 py-1 rounded-lg ${
              loading || !isFormChanged ? 'opacity-50' : 'bg-white/20'
            }`}
          >
            {loading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text className="text-white font-semibold text-lg">Save</Text>
            )}
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView className="flex-1 px-4 py-6">
        {/* Profile Picture */}
        <View className="items-center mb-8">
          <TouchableOpacity
            onPress={handleImagePicker}
            className="relative"
            disabled={uploadingImage}
          >
            <View className="w-24 h-24 bg-white rounded-full items-center justify-center shadow-lg overflow-hidden">
              {user?.profilePic?.url ? (
                <Image
                  source={{ uri: user.profilePic.url }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
              ) : (
                <View className="w-full h-full bg-indigo-100 items-center justify-center">
                  <Text className="text-indigo-600 text-2xl font-bold">{userInitials}</Text>
                </View>
              )}
            </View>
            {uploadingImage ? (
              <View className="absolute inset-0 bg-black/50 rounded-full items-center justify-center">
                <ActivityIndicator color="white" size="small" />
              </View>
            ) : (
              <View className="absolute -bottom-2 -right-2 bg-indigo-600 rounded-full p-2">
                <Icon name="camera-alt" size={20} color="white" />
              </View>
            )}
          </TouchableOpacity>
          <Text className="text-gray-600 mt-3">Tap to change photo</Text>
        </View>

        {/* Form Fields */}
        <View className="space-y-4">
          {/* Name */}
          <View>
            <Text className="text-gray-700 font-semibold mb-2">Name *</Text>
            <View className="bg-white rounded-2xl p-4 flex-row items-center shadow-sm">
              <Icon name="person" size={24} color="#9ca3af" />
              <TextInput
                className="flex-1 ml-3 text-gray-800 text-lg"
                value={formData.name}
                onChangeText={(value) => handleInputChange('name', value)}
                placeholder="Enter your name"
                placeholderTextColor="#9ca3af"
                editable={!loading}
              />
            </View>
          </View>

          {/* Email */}
          <View>
            <Text className="text-gray-700 font-semibold mb-2">Email *</Text>
            <View className="bg-white rounded-2xl p-4 flex-row items-center shadow-sm">
              <Icon name="email" size={24} color="#9ca3af" />
              <TextInput
                className="flex-1 ml-3 text-gray-800 text-lg"
                value={formData.email}
                onChangeText={(value) => handleInputChange('email', value)}
                placeholder="Enter your email"
                placeholderTextColor="#9ca3af"
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!loading}
              />
            </View>
          </View>

          {/* Phone */}
          <View>
            <Text className="text-gray-700 font-semibold mb-2">Phone Number</Text>
            <View className="bg-white rounded-2xl p-4 flex-row items-center shadow-sm">
              <Icon name="phone" size={24} color="#9ca3af" />
              <TextInput
                className="flex-1 ml-3 text-gray-800 text-lg"
                value={formData.phone}
                onChangeText={(value) => handleInputChange('phone', value)}
                placeholder="Enter phone number"
                placeholderTextColor="#9ca3af"
                keyboardType="phone-pad"
                editable={!loading}
              />
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View className="mt-8 space-y-3 mb-10">
          <TouchableOpacity
            onPress={handleSave}
            disabled={loading || !isFormChanged}
            className={`rounded-2xl py-4 items-center shadow-lg ${
              loading || !isFormChanged 
                ? 'bg-gray-400' 
                : 'bg-indigo-600'
            }`}
          >
            {loading ? (
              <View className="flex-row items-center">
                <ActivityIndicator color="white" size="small" />
                <Text className="text-white font-bold text-lg ml-2">Updating...</Text>
              </View>
            ) : (
              <Text className="text-white font-bold text-lg">
                Save Changes
              </Text>
            )}
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={handleCancel}
            disabled={loading}
            className="bg-white border-2 border-indigo-600 rounded-2xl py-4 items-center"
          >
            <Text className="text-indigo-600 font-bold text-lg">Cancel</Text>
          </TouchableOpacity>
        </View>

        {/* Info Section */}
        <View className="bg-blue-50 rounded-2xl p-4 mb-4">
          <View className="flex-row items-center mb-2">
            <Icon name="info" size={20} color="#3b82f6" />
            <Text className="text-blue-800 font-semibold ml-2">Profile Tips</Text>
          </View>
          <Text className="text-blue-700 text-sm leading-5">
            • Keep your profile information up to date{'\n'}
            • Use a clear profile picture{'\n'}
            • Verify your email and phone for better security
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default EditProfileScreen;