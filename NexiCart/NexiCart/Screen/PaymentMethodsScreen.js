// screens/PaymentMethodsScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';

const PaymentMethodsScreen = ({ navigation }) => {
  const [paymentMethods, setPaymentMethods] = useState([
    {
      id: 1,
      type: 'visa',
      cardNumber: '**** **** **** 1234',
      cardHolder: 'John Doe',
      expiryDate: '12/26',
      isDefault: true,
    },
    {
      id: 2,
      type: 'mastercard',
      cardNumber: '**** **** **** 5678',
      cardHolder: 'John Doe',
      expiryDate: '08/27',
      isDefault: false,
    },
    {
      id: 3,
      type: 'paypal',
      email: 'john.doe@example.com',
      isDefault: false,
    },
  ]);

  const setDefaultPayment = (paymentId) => {
    setPaymentMethods(prev => 
      prev.map(payment => ({
        ...payment,
        isDefault: payment.id === paymentId
      }))
    );
  };

  const deletePaymentMethod = (paymentId) => {
    Alert.alert(
      'Remove Payment Method',
      'Are you sure you want to remove this payment method?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: () => setPaymentMethods(prev => prev.filter(payment => payment.id !== paymentId))
        }
      ]
    );
  };

  const getCardIcon = (type) => {
    switch (type.toLowerCase()) {
      case 'visa': return 'credit-card';
      case 'mastercard': return 'credit-card';
      case 'paypal': return 'account-balance-wallet';
      default: return 'payment';
    }
  };

  const getCardColor = (type) => {
    switch (type.toLowerCase()) {
      case 'visa': return 'from-blue-500 to-blue-700';
      case 'mastercard': return 'from-red-500 to-red-700';
      case 'paypal': return 'from-blue-600 to-indigo-700';
      default: return 'from-gray-500 to-gray-700';
    }
  };

  const renderPaymentItem = ({ item }) => (
    <View className="mb-4">
      {item.type === 'paypal' ? (
        // PayPal Card
        <View className="bg-white rounded-2xl p-4 shadow-sm">
          <View className="flex-row justify-between items-start mb-3">
            <View className="flex-row items-center">
              <View className="w-12 h-12 bg-blue-100 rounded-xl items-center justify-center mr-3">
                <Icon name="account-balance-wallet" size={24} color="#2563eb" />
              </View>
              <View>
                <Text className="text-gray-800 font-bold text-lg">PayPal</Text>
                <Text className="text-gray-600">{item.email}</Text>
              </View>
            </View>
            {item.isDefault && (
              <View className="bg-green-100 px-2 py-1 rounded-full">
                <Text className="text-green-800 text-xs font-semibold">Default</Text>
              </View>
            )}
          </View>
          
          <View className="flex-row justify-between items-center">
            <View className="flex-row space-x-3">
              {!item.isDefault && (
                <TouchableOpacity 
                  onPress={() => setDefaultPayment(item.id)}
                  className="bg-indigo-100 px-4 py-2 rounded-xl"
                >
                  <Text className="text-indigo-600 font-semibold">Set Default</Text>
                </TouchableOpacity>
              )}
            </View>
            <TouchableOpacity 
              onPress={() => deletePaymentMethod(item.id)}
              className="p-2"
            >
              <Icon name="delete" size={24} color="#ef4444" />
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        // Credit Card
        <View>
          <LinearGradient
            colors={['#6366f1', '#9333ea']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="rounded-2xl p-6 mb-3"
          >
            <View className="flex-row justify-between items-start mb-4">
              <Icon name={getCardIcon(item.type)} size={32} color="white" />
              {item.isDefault && (
                <View className="bg-white/20 px-2 py-1 rounded-full">
                  <Text className="text-white text-xs font-semibold">Default</Text>
                </View>
              )}
            </View>
            
            <Text className="text-white text-xl font-mono mb-4 tracking-widest">
              {item.cardNumber}
            </Text>
            
            <View className="flex-row justify-between">
              <View>
                <Text className="text-white/70 text-xs mb-1">CARDHOLDER</Text>
                <Text className="text-white font-semibold">{item.cardHolder}</Text>
              </View>
              <View>
                <Text className="text-white/70 text-xs mb-1">EXPIRES</Text>
                <Text className="text-white font-semibold">{item.expiryDate}</Text>
              </View>
            </View>
          </LinearGradient>
          
          {/* Card Actions */}
          <View className="flex-row justify-between items-center">
            <View className="flex-row space-x-3">
              {!item.isDefault && (
                <TouchableOpacity 
                  onPress={() => setDefaultPayment(item.id)}
                  className="bg-indigo-100 px-4 py-2 rounded-xl"
                >
                  <Text className="text-indigo-600 font-semibold">Set Default</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity 
                onPress={() => navigation.navigate('EditCard', { card: item })}
                className="bg-gray-100 px-4 py-2 rounded-xl"
              >
                <Text className="text-gray-700 font-semibold">Edit</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity 
              onPress={() => deletePaymentMethod(item.id)}
              className="p-2"
            >
              <Icon name="delete" size={24} color="#ef4444" />
            </TouchableOpacity>
          </View>
        </View>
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
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
              <Icon name="arrow-back" size={28} color="white" />
            </TouchableOpacity>
            <Text className="text-white text-xl font-bold">Payment Methods</Text>
          </View>
          <TouchableOpacity 
            onPress={() => navigation.navigate('AddPayment')}
            className="bg-white/20 rounded-full p-2"
          >
            <Icon name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Content */}
      {paymentMethods.length === 0 ? (
        // Empty State
        <View className="flex-1 items-center justify-center px-6">
          <View className="w-32 h-32 bg-gray-200 rounded-full items-center justify-center mb-6">
            <Icon name="payment" size={64} color="#9ca3af" />
          </View>
          <Text className="text-gray-800 text-2xl font-bold mb-2">No Payment Methods</Text>
          <Text className="text-gray-600 text-center mb-8">
            Add your preferred payment methods for quick and secure checkout
          </Text>
          <TouchableOpacity 
            onPress={() => navigation.navigate('AddPayment')}
            className="bg-indigo-600 px-8 py-4 rounded-2xl"
          >
            <Text className="text-white font-bold text-lg">Add Payment Method</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="flex-1">
          {/* Add New Payment Button */}
          <TouchableOpacity 
            onPress={() => navigation.navigate('AddPayment')}
            className="bg-white mx-4 mt-4 p-4 rounded-2xl shadow-sm flex-row items-center"
          >
            <View className="w-12 h-12 bg-indigo-100 rounded-xl items-center justify-center mr-4">
              <Icon name="add" size={24} color="#6366f1" />
            </View>
            <Text className="text-indigo-600 font-semibold text-lg">Add Payment Method</Text>
          </TouchableOpacity>

          {/* Payment Methods List */}
          <FlatList
            data={paymentMethods}
            renderItem={renderPaymentItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
            showsVerticalScrollIndicator={false}
          />
        </View>
      )}
    </SafeAreaView>
  );
};

export default PaymentMethodsScreen;