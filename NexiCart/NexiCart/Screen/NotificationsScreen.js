// screens/NotificationsScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';

const NotificationsScreen = ({ navigation }) => {
  const [settings, setSettings] = useState({
    pushNotifications: true,
    orderUpdates: true,
    promotions: false,
    newArrivals: true,
    priceDrops: true,
    emailNotifications: true,
    smsNotifications: false,
    weeklyNewsletter: true,
    flashSales: true,
    wishlistUpdates: true,
  });

  const toggleSetting = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const notificationCategories = [
    {
      title: 'Push Notifications',
      description: 'General notifications on your device',
      items: [
        { key: 'pushNotifications', title: 'Enable Push Notifications', subtitle: 'Allow app to send notifications' },
        { key: 'orderUpdates', title: 'Order Updates', subtitle: 'Get notified about order status changes' },
        { key: 'promotions', title: 'Promotions & Offers', subtitle: 'Special deals and discounts' },
        { key: 'newArrivals', title: 'New Arrivals', subtitle: 'Latest products and collections' },
        { key: 'priceDrops', title: 'Price Drops', subtitle: 'When items in your wishlist go on sale' },
      ]
    },
    {
      title: 'Communication',
      description: 'Email and SMS preferences',
      items: [
        { key: 'emailNotifications', title: 'Email Notifications', subtitle: 'Receive updates via email' },
        { key: 'smsNotifications', title: 'SMS Notifications', subtitle: 'Get text message updates' },
        { key: 'weeklyNewsletter', title: 'Weekly Newsletter', subtitle: 'Weekly roundup of deals and trends' },
      ]
    },
    {
      title: 'Special Events',
      description: 'Limited time events and sales',
      items: [
        { key: 'flashSales', title: 'Flash Sales', subtitle: 'Time-limited special offers' },
        { key: 'wishlistUpdates', title: 'Wishlist Updates', subtitle: 'Changes to your saved items' },
      ]
    }
  ];

  const renderNotificationItem = ({ title, subtitle, settingKey }) => (
    <View className="bg-white rounded-2xl p-4 mb-3 shadow-sm">
      <View className="flex-row items-center justify-between">
        <View className="flex-1 mr-4">
          <Text className="text-gray-800 font-semibold text-lg">{title}</Text>
          <Text className="text-gray-600 text-sm mt-1">{subtitle}</Text>
        </View>
        <Switch
          value={settings[settingKey]}
          onValueChange={() => toggleSetting(settingKey)}
          trackColor={{ false: '#e5e7eb', true: '#a5b4fc' }}
          thumbColor={settings[settingKey] ? '#6366f1' : '#f3f4f6'}
        />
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
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
            <Icon name="arrow-back" size={28} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-xl font-bold">Notifications</Text>
        </View>
      </LinearGradient>

      <ScrollView className="flex-1 px-4 py-6">
        {/* Notification Categories */}
        {notificationCategories.map((category, categoryIndex) => (
          <View key={categoryIndex} className="mb-6">
            <View className="mb-4">
              <Text className="text-gray-800 text-xl font-bold">{category.title}</Text>
              <Text className="text-gray-600 mt-1">{category.description}</Text>
            </View>
            
            {category.items.map((item, itemIndex) => (
              <View key={itemIndex}>
                {renderNotificationItem({ 
                  title: item.title, 
                  subtitle: item.subtitle, 
                  settingKey: item.key 
                })}
              </View>
            ))}
          </View>
        ))}

       
      </ScrollView>
    </SafeAreaView>
  );
};

export default NotificationsScreen;