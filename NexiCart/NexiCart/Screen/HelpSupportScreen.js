// screens/HelpSupportScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';

const HelpSupportScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFaq, setExpandedFaq] = useState(null);

  const helpCategories = [
    {
      icon: 'shopping-bag',
      title: 'Orders & Shipping',
      subtitle: 'Track orders, delivery info',
      color: 'bg-blue-100',
      iconColor: '#2563eb',
    },
    {
      icon: 'payment',
      title: 'Payment & Billing',
      subtitle: 'Payment issues, refunds',
      color: 'bg-green-100',
      iconColor: '#059669',
    },
    {
      icon: 'assignment-return',
      title: 'Returns & Exchanges',
      subtitle: 'Return policy, exchanges',
      color: 'bg-orange-100',
      iconColor: '#ea580c',
    },
    {
      icon: 'account-circle',
      title: 'Account & Profile',
      subtitle: 'Account settings, security',
      color: 'bg-purple-100',
      iconColor: '#9333ea',
    },
    {
      icon: 'local-offer',
      title: 'Promotions & Coupons',
      subtitle: 'Discount codes, offers',
      color: 'bg-pink-100',
      iconColor: '#e91e63',
    },
    {
      icon: 'bug-report',
      title: 'Technical Issues',
      subtitle: 'App problems, bugs',
      color: 'bg-red-100',
      iconColor: '#dc2626',
    },
  ];

  const quickActions = [
    {
      icon: 'chat',
      title: 'Live Chat',
      subtitle: 'Chat with our support team',
      action: () => {
        // Navigate to chat screen or open chat widget
        console.log('Open live chat');
      },
    },
    {
      icon: 'phone',
      title: 'Call Us',
      subtitle: '+1 (800) 123-4567',
      action: () => Linking.openURL('tel:+18001234567'),
    },
    {
      icon: 'email',
      title: 'Email Support',
      subtitle: 'support@example.com',
      action: () => Linking.openURL('mailto:support@example.com'),
    },
  ];

  const faqs = [
    {
      id: 1,
      question: 'How do I track my order?',
      answer: 'You can track your order by going to the "My Orders" section in your profile. Click on any order to see detailed tracking information including current status, estimated delivery date, and tracking number.',
    },
    {
      id: 2,
      question: 'What is your return policy?',
      answer: 'We offer a 30-day return policy on most items. Items must be in original condition with tags attached. Refunds are processed within 5-7 business days after we receive your return.',
    },
    {
      id: 3,
      question: 'How do I apply a coupon code?',
      answer: 'During checkout, look for the "Promo Code" or "Coupon Code" field. Enter your code and click "Apply". The discount will be reflected in your order total before payment.',
    },
    {
      id: 4,
      question: 'Do you offer international shipping?',
      answer: 'Yes, we ship to over 50 countries worldwide. International shipping rates and delivery times vary by location. You can view shipping options at checkout.',
    },
    {
      id: 5,
      question: 'How can I change my delivery address?',
      answer: 'You can update your delivery address in the "Addresses" section of your profile. For orders already placed, contact our support team within 1 hour of placing the order.',
    },
    {
      id: 6,
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit cards (Visa, Mastercard, American Express), PayPal, Apple Pay, Google Pay, and digital wallets. All transactions are secure and encrypted.',
    },
  ];

  const toggleFaq = (faqId) => {
    setExpandedFaq(expandedFaq === faqId ? null : faqId);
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
          <Text className="text-white text-xl font-bold">Help & Support</Text>
        </View>
      </LinearGradient>

      <ScrollView className="flex-1 px-4 py-6">
        {/* Search Bar */}
        <View className="bg-white rounded-2xl p-4 mb-6 flex-row items-center shadow-sm">
          <Icon name="search" size={24} color="#9ca3af" />
          <TextInput
            className="flex-1 ml-3 text-gray-800 text-lg"
            placeholder="Search for help..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9ca3af"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Icon name="clear" size={24} color="#9ca3af" />
            </TouchableOpacity>
          )}
        </View>

        {/* Quick Contact */}
        <Text className="text-gray-800 text-xl font-bold mb-4">Quick Contact</Text>
        <View className="mb-6">
          {quickActions.map((action, index) => (
            <TouchableOpacity
              key={index}
              onPress={action.action}
              className="bg-white rounded-2xl p-4 mb-3 flex-row items-center shadow-sm"
            >
              <View className="w-12 h-12 bg-indigo-100 rounded-xl items-center justify-center mr-4">
                <Icon name={action.icon} size={24} color="#6366f1" />
              </View>
              <View className="flex-1">
                <Text className="text-gray-800 font-semibold text-lg">{action.title}</Text>
                <Text className="text-gray-600 text-sm">{action.subtitle}</Text>
              </View>
              <Icon name="chevron-right" size={24} color="#9ca3af" />
            </TouchableOpacity>
          ))}
        </View>

        {/* Help Categories */}
        <Text className="text-gray-800 text-xl font-bold mb-4">Browse Topics</Text>
        <View className="mb-6">
          {helpCategories.map((category, index) => (
            <TouchableOpacity
              key={index}
              className="bg-white rounded-2xl p-4 mb-3 flex-row items-center shadow-sm"
            >
              <View className={`w-12 h-12 ${category.color} rounded-xl items-center justify-center mr-4`}>
                <Icon name={category.icon} size={24} color={category.iconColor} />
              </View>
              <View className="flex-1">
                <Text className="text-gray-800 font-semibold text-lg">{category.title}</Text>
                <Text className="text-gray-600 text-sm">{category.subtitle}</Text>
              </View>
              <Icon name="chevron-right" size={24} color="#9ca3af" />
            </TouchableOpacity>
          ))}
        </View>

        {/* FAQs */}
        <Text className="text-gray-800 text-xl font-bold mb-4">Frequently Asked Questions</Text>
        <View className="mb-6">
          {faqs.map((faq) => (
            <View key={faq.id} className="bg-white rounded-2xl p-4 mb-3 shadow-sm">
              <TouchableOpacity
                onPress={() => toggleFaq(faq.id)}
                className="flex-row items-center justify-between"
              >
                <Text className="text-gray-800 font-semibold text-base flex-1 mr-4">
                  {faq.question}
                </Text>
                <Icon 
                  name={expandedFaq === faq.id ? "expand-less" : "expand-more"} 
                  size={24} 
                  color="#9ca3af" 
                />
              </TouchableOpacity>
              
              {expandedFaq === faq.id && (
                <View className="mt-3 pt-3 border-t border-gray-200">
                  <Text className="text-gray-600 text-base leading-6">
                    {faq.answer}
                  </Text>
                </View>
              )}
            </View>
          ))}
        </View>

        {/* Additional Resources */}
        <Text className="text-gray-800 text-xl font-bold mb-4">Additional Resources</Text>
        <View className="space-y-3 mb-6">
          <TouchableOpacity className="bg-white rounded-2xl p-4 flex-row items-center shadow-sm">
            <View className="w-12 h-12 bg-indigo-100 rounded-xl items-center justify-center mr-4">
              <Icon name="description" size={24} color="#6366f1" />
            </View>
            <View className="flex-1">
              <Text className="text-gray-800 font-semibold text-lg">User Guide</Text>
              <Text className="text-gray-600 text-sm">Complete app user manual</Text>
            </View>
            <Icon name="chevron-right" size={24} color="#9ca3af" />
          </TouchableOpacity>

          <TouchableOpacity className="bg-white rounded-2xl p-4 flex-row items-center shadow-sm">
            <View className="w-12 h-12 bg-indigo-100 rounded-xl items-center justify-center mr-4">
              <Icon name="feedback" size={24} color="#6366f1" />
            </View>
            <View className="flex-1">
              <Text className="text-gray-800 font-semibold text-lg">Send Feedback</Text>
              <Text className="text-gray-600 text-sm">Help us improve the app</Text>
            </View>
            <Icon name="chevron-right" size={24} color="#9ca3af" />
          </TouchableOpacity>

          <TouchableOpacity className="bg-white rounded-2xl p-4 flex-row items-center shadow-sm">
            <View className="w-12 h-12 bg-indigo-100 rounded-xl items-center justify-center mr-4">
              <Icon name="policy" size={24} color="#6366f1" />
            </View>
            <View className="flex-1">
              <Text className="text-gray-800 font-semibold text-lg">Terms & Policies</Text>
              <Text className="text-gray-600 text-sm">Privacy policy, terms of service</Text>
            </View>
            <Icon name="chevron-right" size={24} color="#9ca3af" />
          </TouchableOpacity>

          <TouchableOpacity className="bg-white rounded-2xl p-4 flex-row items-center shadow-sm">
            <View className="w-12 h-12 bg-indigo-100 rounded-xl items-center justify-center mr-4">
              <Icon name="rate-review" size={24} color="#6366f1" />
            </View>
            <View className="flex-1">
              <Text className="text-gray-800 font-semibold text-lg">Rate Our App</Text>
              <Text className="text-gray-600 text-sm">Share your experience</Text>
            </View>
            <Icon name="chevron-right" size={24} color="#9ca3af" />
          </TouchableOpacity>
        </View>

        {/* Contact Info Card */}
        <LinearGradient
          colors={['#f8fafc', '#e2e8f0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="rounded-2xl p-6 mb-8"
        >
          <View className="items-center">
            <View className="w-16 h-16 bg-indigo-100 rounded-full items-center justify-center mb-4">
              <Icon name="support-agent" size={32} color="#6366f1" />
            </View>
            <Text className="text-gray-800 text-lg font-bold mb-2 text-center">
              Still Need Help?
            </Text>
            <Text className="text-gray-600 text-center mb-4">
              Our support team is available 24/7 to assist you with any questions or concerns.
            </Text>
            <View className="bg-white rounded-xl p-4 w-full">
              <View className="flex-row items-center mb-2">
                <Icon name="email" size={20} color="#6366f1" />
                <Text className="text-gray-700 ml-3">support@example.com</Text>
              </View>
              <View className="flex-row items-center mb-2">
                <Icon name="phone" size={20} color="#6366f1" />
                <Text className="text-gray-700 ml-3">+1 (800) 123-4567</Text>
              </View>
              <View className="flex-row items-center">
                <Icon name="schedule" size={20} color="#6366f1" />
                <Text className="text-gray-700 ml-3">Available 24/7</Text>
              </View>
            </View>
          </View>
        </LinearGradient>
      </ScrollView>
    </SafeAreaView>
  );
};

export default HelpSupportScreen;