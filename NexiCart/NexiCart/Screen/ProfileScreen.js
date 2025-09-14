import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useAuthStore } from '../Stores/authStore';

const ProfileScreen = ({ navigation }) => {
  const { 
    user, 
    logout, 
    isHydrated, 
    loadAuth, 
    getUserStats, 
    uploadProfileImage, 
    deleteProfileImage,
    refreshUserProfile
  } = useAuthStore();
  const [stats, setStats] = useState({ orders: 0, wishlist: 0, reviews: 0 });
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    const initializeProfile = async () => {
      if (!isHydrated) {
        await loadAuth();
        console.log('Auth state after load:', useAuthStore.getState().token);
      }
      
      const userStats = getUserStats();
      setStats(userStats);
    };
    initializeProfile();
  }, [isHydrated]);



  useEffect(() => {
    if (user) {
      console.log('ProfileScreen - User data:', {
        name: user.name,
        email: user.email,
        phone: user.phone,
        profilePic: user.profilePic?.url,
        id: user._id,
      });
    } else {
      console.log('ProfileScreen - No user data');
    }
  }, [user]);

  const menuItems = [
    { icon: 'shopping-bag', title: 'My Orders', subtitle: 'Track your orders', screen: 'Orders' },
    { icon: 'location-on', title: 'Addresses', subtitle: 'Manage addresses', screen: 'Addresses' },
    { icon: 'notifications', title: 'Notifications', subtitle: 'Preferences', screen: 'Notifications' },
    { icon: 'help', title: 'Help & Support', subtitle: 'Get assistance', screen: 'HelpSupport' },
    { icon: 'info', title: 'About', subtitle: 'App information', screen: 'About' },
    { icon: 'logout', title: 'Sign Out', subtitle: 'Logout from account', isLogout: true },
  ];

  const handleNavigation = (item) => {
    if (item.isLogout) {
      Alert.alert(
        'Confirm Logout',
        'Are you sure you want to logout?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Logout',
            style: 'destructive',
            onPress: async () => {
              await logout();
              navigation.replace('LoginScreen');
            },
          },
        ]
      );
      return;
    }
    if (item.screen) {
      navigation.navigate(item.screen);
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
        console.log('Selected image:', pickedImage);
        
        const response = await uploadProfileImage(pickedImage.uri);
        if (response.success) {
          Alert.alert('Success', 'Profile picture updated successfully!');
        } else {
          Alert.alert('Error', response.error || 'Failed to update profile picture');
        }
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('Error', 'Failed to pick image');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDeleteImage = async () => {
    Alert.alert(
      'Delete Profile Picture',
      'Are you sure you want to delete your profile picture?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const response = await deleteProfileImage();
            if (response.success) {
              Alert.alert('Success', 'Profile picture deleted successfully!');
            } else {
              Alert.alert('Error', response.error || 'Failed to delete profile picture');
            }
          },
        },
      ]
    );
  };

  if (!isHydrated) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <ActivityIndicator size="large" color="#6366f1" />
        <Text className="text-gray-600 mt-4">Loading profile...</Text>
      </SafeAreaView>
    );
  }

  const displayName = user?.name || 'Guest User';
  const displayEmail = user?.email || 'guest@example.com';
  const userInitials = displayName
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
        className="px-4 py-8"
      >

        
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={handleImagePicker}
            onLongPress={user?.profilePic?.url ? handleDeleteImage : null}
            className="relative mr-4"
            disabled={uploadingImage}
          >
            <View className="w-20 h-20 bg-white rounded-full items-center justify-center overflow-hidden">
              {user?.profilePic?.url ? (
                <Image
                  source={{ uri: user.profilePic.url }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
              ) : (
                <View className="w-full h-full bg-indigo-100 items-center justify-center">
                  <Text className="text-indigo-600 text-xl font-bold">{userInitials}</Text>
                </View>
              )}
            </View>
            {uploadingImage ? (
              <View className="absolute inset-0 bg-black/50 rounded-full items-center justify-center">
                <ActivityIndicator color="white" size="small" />
              </View>
            ) : (
              <View className="absolute -bottom-1 -right-1 bg-indigo-500 rounded-full w-6 h-6 items-center justify-center">
                <Icon name="camera-alt" size={14} color="white" />
              </View>
            )}
          </TouchableOpacity>
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold mb-1">{displayName}</Text>
            <Text className="text-white/80 text-base mb-2">{displayEmail}</Text>
            {user?.phone && (
              <Text className="text-white/60 text-sm mb-2">{user.phone}</Text>
            )}
            <TouchableOpacity
              className="bg-white/20 px-4 py-2 rounded-2xl self-start"
              onPress={() => navigation.navigate('EditProfile')}
            >
              <Text className="text-white font-semibold">Edit Profile</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      {/* User Info */}
      {user && (
        <View className="bg-white mx-4 rounded-2xl shadow-sm p-4 mb-4">
          <Text className="text-lg font-semibold text-gray-800 mb-3">Account Details</Text>
          <View className="space-y-2">
            <View className="flex-row justify-between py-2">
              <Text className="text-gray-600">Name</Text>
              <Text className="text-gray-800 font-medium">{displayName}</Text>
            </View>
            <View className="flex-row justify-between py-2">
              <Text className="text-gray-600">Email</Text>
              <Text className="text-gray-800 font-medium">{displayEmail}</Text>
            </View>
            {user.phone && (
              <View className="flex-row justify-between py-2">
                <Text className="text-gray-600">Phone</Text>
                <Text className="text-gray-800 font-medium">{user.phone}</Text>
              </View>
            )}
            <View className="flex-row justify-between py-2">
              <Text className="text-gray-600">User ID</Text>
              <Text className="text-gray-800 font-mono text-sm">{user._id?.substring(0, 8)}...</Text>
            </View>
          </View>
        </View>
      )}

      {/* Menu Items */}
      <ScrollView className="flex-1 px-4">
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            className="bg-white p-4 rounded-2xl mb-3 flex-row items-center shadow-sm"
            onPress={() => handleNavigation(item)}
          >
            <View
              className={`w-12 h-12 rounded-2xl items-center justify-center ${
                item.isLogout ? 'bg-red-100' : 'bg-indigo-100'
              }`}
            >
              <Icon
                name={item.icon}
                size={24}
                color={item.isLogout ? '#ef4444' : '#6366f1'}
              />
            </View>
            <View className="flex-1 ml-4">
              <Text
                className={`text-lg font-semibold ${item.isLogout ? 'text-red-500' : 'text-gray-800'}`}
              >
                {item.title}
              </Text>
              <Text className="text-gray-600 text-sm">{item.subtitle}</Text>
            </View>
            <Icon name="chevron-right" size={24} color="#9ca3af" />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileScreen;