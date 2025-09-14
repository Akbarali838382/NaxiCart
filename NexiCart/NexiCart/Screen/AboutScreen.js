// screens/AboutScreen.js
import React from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Linking,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';

const AboutScreen = ({ navigation }) => {
  const appInfo = {
    name: 'ShopEasy',
    version: '2.1.4',
    buildNumber: '2024.08.30',
    developer: 'ShopEasy Inc.',
    website: 'https://www.shopeasy.com',
    email: 'info@shopeasy.com',
    phone: '+1 (800) 123-4567',
  };

  const teamMembers = [
    {
      name: 'Sarah Johnson',
      role: 'CEO & Founder',
      image: 'https://via.placeholder.com/80x80',
    },
    {
      name: 'Mike Chen',
      role: 'CTO',
      image: 'https://via.placeholder.com/80x80',
    },
    {
      name: 'Emily Davis',
      role: 'Head of Design',
      image: 'https://via.placeholder.com/80x80',
    },
  ];

  const socialLinks = [
    {
      name: 'Website',
      icon: 'language',
      url: 'https://www.shopeasy.com',
      color: '#6366f1',
    },
    {
      name: 'Facebook',
      icon: 'facebook',
      url: 'https://facebook.com/shopeasy',
      color: '#1877f2',
    },
    {
      name: 'Twitter',
      icon: 'trending-up',
      url: 'https://twitter.com/shopeasy',
      color: '#1da1f2',
    },
    {
      name: 'Instagram',
      icon: 'camera-alt',
      url: 'https://instagram.com/shopeasy',
      color: '#e4405f',
    },
    {
      name: 'LinkedIn',
      icon: 'business',
      url: 'https://linkedin.com/company/shopeasy',
      color: '#0077b5',
    },
  ];

  const legalLinks = [
    {
      title: 'Terms of Service',
      subtitle: 'User agreement and terms',
      icon: 'description',
      onPress: () => console.log('Open Terms of Service'),
    },
    {
      title: 'Privacy Policy',
      subtitle: 'How we protect your data',
      icon: 'privacy-tip',
      onPress: () => console.log('Open Privacy Policy'),
    },
    {
      title: 'Cookie Policy',
      subtitle: 'Cookie usage information',
      icon: 'cookie',
      onPress: () => console.log('Open Cookie Policy'),
    },
    {
      title: 'Licenses',
      subtitle: 'Third-party licenses',
      icon: 'article',
      onPress: () => console.log('Open Licenses'),
    },
  ];

  const features = [
    { icon: 'shopping-cart', title: 'Easy Shopping', description: 'Browse thousands of products' },
    { icon: 'local-shipping', title: 'Fast Delivery', description: 'Quick and reliable shipping' },
    { icon: 'security', title: 'Secure Payments', description: 'Safe and encrypted transactions' },
    { icon: 'support-agent', title: '24/7 Support', description: 'Always here to help you' },
  ];

  const openUrl = (url) => {
    Linking.openURL(url).catch(err => console.error('Failed to open URL:', err));
  };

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
          <Text className="text-white text-xl font-bold">About</Text>
        </View>
      </LinearGradient>

      <ScrollView className="flex-1 px-4 py-6">
        {/* App Logo and Info */}
        <View className="bg-white rounded-2xl p-6 mb-6 items-center shadow-sm">
          
            <Image source={require('../assets/Images/mylogo.png')} className='h-40 w-40' resizeMode='cover'/>
          
          <Text className="text-gray-800 text-2xl font-bold mb-2">{appInfo.name}</Text>
          <Text className="text-gray-600 text-lg mb-2">Version {appInfo.version}</Text>
          <Text className="text-gray-500 text-sm mb-4">Build {appInfo.buildNumber}</Text>
          
          <Text className="text-gray-600 text-center leading-6">
            Your ultimate shopping companion. Discover amazing products, 
            enjoy seamless shopping experiences, and get everything delivered 
            right to your doorstep.
          </Text>
        </View>

        {/* Features */}
        <Text className="text-gray-800 text-xl font-bold mb-4">What We Offer</Text>
        <View className="mb-6">
          {features.map((feature, index) => (
            <View key={index} className="bg-white rounded-2xl p-4 mb-3 flex-row items-center shadow-sm">
              <View className="w-12 h-12 bg-indigo-100 rounded-xl items-center justify-center mr-4">
                <Icon name={feature.icon} size={24} color="#6366f1" />
              </View>
              <View className="flex-1">
                <Text className="text-gray-800 font-semibold text-lg">{feature.title}</Text>
                <Text className="text-gray-600 text-sm">{feature.description}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Our Team */}
        <Text className="text-gray-800 text-xl font-bold mb-4">Meet Our Team</Text>
        <View className="bg-white rounded-2xl p-6 mb-6 shadow-sm">
          <View className="flex-row justify-around">
            {teamMembers.map((member, index) => (
              <View key={index} className="items-center flex-1">
                <Image 
                  source={{ uri: member.image }} 
                  className="w-16 h-16 rounded-full bg-gray-200 mb-2"
                />
                <Text className="text-gray-800 font-semibold text-center">{member.name}</Text>
                <Text className="text-gray-600 text-xs text-center">{member.role}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Contact Information */}
        <Text className="text-gray-800 text-xl font-bold mb-4">Get In Touch</Text>
        <View className="bg-white rounded-2xl p-6 mb-6 shadow-sm">
          <TouchableOpacity 
            onPress={() => openUrl(`mailto:${appInfo.email}`)}
            className="flex-row items-center mb-4"
          >
            <Icon name="email" size={24} color="#6366f1" />
            <Text className="text-gray-700 ml-3 text-lg">{appInfo.email}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            onPress={() => openUrl(`tel:${appInfo.phone}`)}
            className="flex-row items-center mb-4"
          >
            <Icon name="phone" size={24} color="#6366f1" />
            <Text className="text-gray-700 ml-3 text-lg">{appInfo.phone}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            onPress={() => openUrl(appInfo.website)}
            className="flex-row items-center"
          >
            <Icon name="language" size={24} color="#6366f1" />
            <Text className="text-gray-700 ml-3 text-lg">{appInfo.website}</Text>
          </TouchableOpacity>
        </View>

        {/* Social Media */}
        <Text className="text-gray-800 text-xl font-bold mb-4">Follow Us</Text>
        <View className="bg-white rounded-2xl p-6 mb-6 shadow-sm">
          <View className="flex-row flex-wrap justify-between">
            {socialLinks.map((social, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => openUrl(social.url)}
                className="items-center mb-4"
                style={{ width: '30%' }}
              >
                <View 
                  className="w-12 h-12 rounded-xl items-center justify-center mb-2"
                  style={{ backgroundColor: `${social.color}20` }}
                >
                  <Icon name={social.icon} size={24} color={social.color} />
                </View>
                <Text className="text-gray-700 text-sm text-center">{social.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Legal Information */}
        <Text className="text-gray-800 text-xl font-bold mb-4">Legal Information</Text>
        <View className="mb-6">
          {legalLinks.map((link, index) => (
            <TouchableOpacity
              key={index}
              onPress={link.onPress}
              className="bg-white rounded-2xl p-4 mb-3 flex-row items-center shadow-sm"
            >
              <View className="w-12 h-12 bg-gray-100 rounded-xl items-center justify-center mr-4">
                <Icon name={link.icon} size={24} color="#6366f1" />
              </View>
              <View className="flex-1">
                <Text className="text-gray-800 font-semibold text-lg">{link.title}</Text>
                <Text className="text-gray-600 text-sm">{link.subtitle}</Text>
              </View>
              <Icon name="chevron-right" size={24} color="#9ca3af" />
            </TouchableOpacity>
          ))}
        </View>

        {/* App Statistics */}
        <Text className="text-gray-800 text-xl font-bold mb-4">App Statistics</Text>
        <View className="bg-white rounded-2xl p-6 mb-6 shadow-sm">
          <View className="flex-row justify-around">
            <View className="items-center">
              <Text className="text-2xl font-bold text-indigo-600">1M+</Text>
              <Text className="text-gray-600 text-sm">Downloads</Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl font-bold text-indigo-600">50K+</Text>
              <Text className="text-gray-600 text-sm">Products</Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl font-bold text-indigo-600">4.8</Text>
              <Text className="text-gray-600 text-sm">Rating</Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl font-bold text-indigo-600">24/7</Text>
              <Text className="text-gray-600 text-sm">Support</Text>
            </View>
          </View>
        </View>

        {/* Rate Our App */}
        <View className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-6 mb-6">
          <View className="items-center">
            <Icon name="star" size={48} color="#fbbf24" />
            <Text className="text-gray-800 text-xl font-bold mt-3 mb-2">Enjoying Our App?</Text>
            <Text className="text-gray-600 text-center mb-4">
              Help us improve by rating our app and sharing your feedback
            </Text>
            <View className="flex-row space-x-3">
              <TouchableOpacity className="bg-indigo-600 px-6 py-3 rounded-xl">
                <Text className="text-white font-semibold">Rate 5 Stars</Text>
              </TouchableOpacity>
              <TouchableOpacity className="bg-white border-2 border-indigo-600 px-6 py-3 rounded-xl">
                <Text className="text-indigo-600 font-semibold">Send Feedback</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Copyright */}
        <View className="items-center py-6">
          <Text className="text-gray-500 text-center">
            © 2024 {appInfo.developer}. All rights reserved.
          </Text>
          <Text className="text-gray-400 text-sm mt-1">
            Made with ❤️ for amazing shopping experiences
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default AboutScreen;