// screens/AddPaymentScreen.js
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

const AddPaymentScreen = ({ navigation, route }) => {
  const editingCard = route?.params?.card;
  const isEditing = !!editingCard;

  const [paymentType, setPaymentType] = useState(editingCard?.type || 'card');
  const [formData, setFormData] = useState({
    cardNumber: editingCard?.cardNumber?.replace(/\*/g, '').replace(/\s/g, '') || '',
    cardHolder: editingCard?.cardHolder || '',
    expiryMonth: editingCard?.expiryDate?.split('/')[0] || '',
    expiryYear: editingCard?.expiryDate?.split('/')[1] || '',
    cvv: '',
    email: editingCard?.email || '',
    isDefault: editingCard?.isDefault || false,
  });

  const [errors, setErrors] = useState({});
  const [cardPreview, setCardPreview] = useState('');

  const paymentMethods = [
    { key: 'card', title: 'Credit/Debit Card', icon: 'credit-card', color: 'bg-blue-100' },
    { key: 'paypal', title: 'PayPal', icon: 'account-balance-wallet', color: 'bg-blue-100' },
  ];

  const handleInputChange = (field, value) => {
    let formattedValue = value;

    // Format card number
    if (field === 'cardNumber') {
      const cleaned = value.replace(/\s/g, '');
      const formatted = cleaned.replace(/(.{4})/g, '$1 ').trim();
      formattedValue = formatted.substring(0, 19); // Limit to 16 digits + 3 spaces
      
      // Update card preview
      const cardType = detectCardType(cleaned);
      setCardPreview(cardType);
    }

    // Format expiry inputs
    if (field === 'expiryMonth') {
      formattedValue = value.replace(/\D/g, '').substring(0, 2);
      if (parseInt(formattedValue) > 12) formattedValue = '12';
    }

    if (field === 'expiryYear') {
      formattedValue = value.replace(/\D/g, '').substring(0, 2);
    }

    // Format CVV
    if (field === 'cvv') {
      formattedValue = value.replace(/\D/g, '').substring(0, 4);
    }

    setFormData(prev => ({ ...prev, [field]: formattedValue }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const detectCardType = (cardNumber) => {
    const cleaned = cardNumber.replace(/\s/g, '');
    if (cleaned.startsWith('4')) return 'visa';
    if (cleaned.startsWith('5') || cleaned.startsWith('2')) return 'mastercard';
    if (cleaned.startsWith('3')) return 'amex';
    return 'card';
  };

  const validateForm = () => {
    const newErrors = {};

    if (paymentType === 'card') {
      const cleanedCardNumber = formData.cardNumber.replace(/\s/g, '');
      
      if (!cleanedCardNumber) {
        newErrors.cardNumber = 'Card number is required';
      } else if (cleanedCardNumber.length < 13 || cleanedCardNumber.length > 19) {
        newErrors.cardNumber = 'Invalid card number';
      }

      if (!formData.cardHolder.trim()) {
        newErrors.cardHolder = 'Cardholder name is required';
      }

      if (!formData.expiryMonth) {
        newErrors.expiryMonth = 'Expiry month is required';
      } else if (parseInt(formData.expiryMonth) < 1 || parseInt(formData.expiryMonth) > 12) {
        newErrors.expiryMonth = 'Invalid month';
      }

      if (!formData.expiryYear) {
        newErrors.expiryYear = 'Expiry year is required';
      } else if (parseInt(formData.expiryYear) < 24) {
        newErrors.expiryYear = 'Card expired';
      }

      if (!formData.cvv) {
        newErrors.cvv = 'CVV is required';
      } else if (formData.cvv.length < 3) {
        newErrors.cvv = 'Invalid CVV';
      }
    } else if (paymentType === 'paypal') {
      if (!formData.email.trim()) {
        newErrors.email = 'Email is required';
      } else if (!formData.email.includes('@')) {
        newErrors.email = 'Invalid email format';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) {
      Alert.alert('Error', 'Please fill in all required fields correctly');
      return;
    }

    // Here you would typically save to your backend/database
    console.log('Saving payment method:', { ...formData, type: paymentType });
    
    Alert.alert(
      'Success',
      isEditing ? 'Payment method updated successfully!' : 'Payment method added successfully!',
      [
        {
          text: 'OK',
          onPress: () => navigation.goBack()
        }
      ]
    );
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
          <Text className="text-white text-xl font-bold flex-1">
            {isEditing ? 'Edit Payment Method' : 'Add Payment Method'}
          </Text>
          <TouchableOpacity onPress={handleSave}>
            <Text className="text-white font-semibold text-lg">Save</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView className="flex-1 px-4 py-6">
        {/* Payment Method Selection */}
        <Text className="text-gray-700 font-semibold mb-3">Payment Method</Text>
        <View className="flex-row mb-6 space-x-3">
          {paymentMethods.map((method) => (
            <TouchableOpacity
              key={method.key}
              onPress={() => setPaymentType(method.key)}
              className={`flex-1 p-4 rounded-2xl items-center ${
                paymentType === method.key ? 'bg-indigo-100 border-2 border-indigo-600' : 'bg-white border-2 border-gray-200'
              } shadow-sm`}
            >
              <View className={`w-12 h-12 ${method.color} rounded-xl items-center justify-center mb-2`}>
                <Icon 
                  name={method.icon} 
                  size={24} 
                  color={paymentType === method.key ? '#6366f1' : '#6b7280'} 
                />
              </View>
              <Text className={`font-semibold text-center ${
                paymentType === method.key ? 'text-indigo-600' : 'text-gray-700'
              }`}>
                {method.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {paymentType === 'card' ? (
          // Credit Card Form
          <View>
            {/* Card Preview */}
            <View className="mb-6">
              <LinearGradient
                colors={['#6366f1', '#9333ea']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                className="rounded-2xl p-6 h-48"
              >
                <View className="flex-row justify-between items-start mb-6">
                  <Icon name="credit-card" size={32} color="white" />
                  <Text className="text-white/70 text-sm uppercase tracking-wide">
                    {cardPreview || 'Card'}
                  </Text>
                </View>
                
                <Text className="text-white text-xl font-mono mb-6 tracking-widest">
                  {formData.cardNumber || '•••• •••• •••• ••••'}
                </Text>
                
                <View className="flex-row justify-between">
                  <View>
                    <Text className="text-white/70 text-xs mb-1">CARDHOLDER</Text>
                    <Text className="text-white font-semibold">
                      {formData.cardHolder || 'FULL NAME'}
                    </Text>
                  </View>
                  <View>
                    <Text className="text-white/70 text-xs mb-1">EXPIRES</Text>
                    <Text className="text-white font-semibold">
                      {formData.expiryMonth && formData.expiryYear 
                        ? `${formData.expiryMonth}/${formData.expiryYear}` 
                        : 'MM/YY'}
                    </Text>
                  </View>
                </View>
              </LinearGradient>
            </View>

            {/* Card Form */}
            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2">Card Number</Text>
              <View className={`bg-white rounded-2xl p-4 flex-row items-center shadow-sm ${errors.cardNumber ? 'border-2 border-red-300' : ''}`}>
                <Icon name="credit-card" size={24} color="#9ca3af" />
                <TextInput
                  className="flex-1 ml-3 text-gray-800 text-lg"
                  placeholder="1234 5678 9012 3456"
                  value={formData.cardNumber}
                  onChangeText={(value) => handleInputChange('cardNumber', value)}
                  keyboardType="numeric"
                  maxLength={19}
                />
              </View>
              {errors.cardNumber && (
                <Text className="text-red-500 text-sm mt-1 ml-2">{errors.cardNumber}</Text>
              )}
            </View>

            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2">Cardholder Name</Text>
              <View className={`bg-white rounded-2xl p-4 flex-row items-center shadow-sm ${errors.cardHolder ? 'border-2 border-red-300' : ''}`}>
                <Icon name="person" size={24} color="#9ca3af" />
                <TextInput
                  className="flex-1 ml-3 text-gray-800 text-lg"
                  placeholder="John Doe"
                  value={formData.cardHolder}
                  onChangeText={(value) => handleInputChange('cardHolder', value)}
                />
              </View>
              {errors.cardHolder && (
                <Text className="text-red-500 text-sm mt-1 ml-2">{errors.cardHolder}</Text>
              )}
            </View>

            <View className="flex-row space-x-3 mb-4">
              <View className="flex-1">
                <Text className="text-gray-700 font-semibold mb-2">Expiry Month</Text>
                <View className={`bg-white rounded-2xl p-4 flex-row items-center shadow-sm ${errors.expiryMonth ? 'border-2 border-red-300' : ''}`}>
                  <Icon name="calendar-today" size={24} color="#9ca3af" />
                  <TextInput
                    className="flex-1 ml-3 text-gray-800 text-lg"
                    placeholder="MM"
                    value={formData.expiryMonth}
                    onChangeText={(value) => handleInputChange('expiryMonth', value)}
                    keyboardType="numeric"
                    maxLength={2}
                  />
                </View>
                {errors.expiryMonth && (
                  <Text className="text-red-500 text-sm mt-1 ml-2">{errors.expiryMonth}</Text>
                )}
              </View>

              <View className="flex-1">
                <Text className="text-gray-700 font-semibold mb-2">Expiry Year</Text>
                <View className={`bg-white rounded-2xl p-4 flex-row items-center shadow-sm ${errors.expiryYear ? 'border-2 border-red-300' : ''}`}>
                  <Icon name="calendar-today" size={24} color="#9ca3af" />
                  <TextInput
                    className="flex-1 ml-3 text-gray-800 text-lg"
                    placeholder="YY"
                    value={formData.expiryYear}
                    onChangeText={(value) => handleInputChange('expiryYear', value)}
                    keyboardType="numeric"
                    maxLength={2}
                  />
                </View>
                {errors.expiryYear && (
                  <Text className="text-red-500 text-sm mt-1 ml-2">{errors.expiryYear}</Text>
                )}
              </View>

              <View className="flex-1">
                <Text className="text-gray-700 font-semibold mb-2">CVV</Text>
                <View className={`bg-white rounded-2xl p-4 flex-row items-center shadow-sm ${errors.cvv ? 'border-2 border-red-300' : ''}`}>
                  <Icon name="lock" size={24} color="#9ca3af" />
                  <TextInput
                    className="flex-1 ml-3 text-gray-800 text-lg"
                    placeholder="123"
                    value={formData.cvv}
                    onChangeText={(value) => handleInputChange('cvv', value)}
                    keyboardType="numeric"
                    maxLength={4}
                    secureTextEntry={true}
                  />
                </View>
                {errors.cvv && (
                  <Text className="text-red-500 text-sm mt-1 ml-2">{errors.cvv}</Text>
                )}
              </View>
            </View>
          </View>
        ) : (
          // PayPal Form
          <View>
            {/* PayPal Preview */}
            <View className="bg-white rounded-2xl p-6 mb-6 shadow-sm border-2 border-blue-200">
              <View className="items-center">
                <View className="w-16 h-16 bg-blue-100 rounded-full items-center justify-center mb-4">
                  <Icon name="account-balance-wallet" size={32} color="#2563eb" />
                </View>
                <Text className="text-gray-800 text-xl font-bold mb-2">PayPal Account</Text>
                <Text className="text-gray-600 text-center">
                  {formData.email || 'Enter your PayPal email address'}
                </Text>
              </View>
            </View>

            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2">PayPal Email</Text>
              <View className={`bg-white rounded-2xl p-4 flex-row items-center shadow-sm ${errors.email ? 'border-2 border-red-300' : ''}`}>
                <Icon name="email" size={24} color="#9ca3af" />
                <TextInput
                  className="flex-1 ml-3 text-gray-800 text-lg"
                  placeholder="your.email@example.com"
                  value={formData.email}
                  onChangeText={(value) => handleInputChange('email', value)}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
              {errors.email && (
                <Text className="text-red-500 text-sm mt-1 ml-2">{errors.email}</Text>
              )}
            </View>
          </View>
        )}

        {/* Set as Default */}
        <TouchableOpacity 
          onPress={() => handleInputChange('isDefault', !formData.isDefault)}
          className="bg-white rounded-2xl p-4 mb-6 flex-row items-center justify-between shadow-sm"
        >
          <View className="flex-row items-center">
            <Icon name="bookmark" size={24} color="#6366f1" />
            <View className="ml-3">
              <Text className="text-gray-800 font-semibold text-lg">Set as Default</Text>
              <Text className="text-gray-600 text-sm">Use this for future purchases</Text>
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

        {/* Security Notice */}
        <View className="bg-green-50 border border-green-200 rounded-2xl p-4 mb-6">
          <View className="flex-row items-center">
            <Icon name="security" size={24} color="#059669" />
            <View className="ml-3 flex-1">
              <Text className="text-green-800 font-semibold">Secure & Encrypted</Text>
              <Text className="text-green-700 text-sm">
                Your payment information is protected with bank-level security
              </Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View className="space-y-3 mb-8">
          <TouchableOpacity 
            onPress={handleSave}
            className="bg-indigo-600 rounded-2xl py-4 items-center shadow-lg"
          >
            <Text className="text-white font-bold text-lg">
              {isEditing ? 'Update Payment Method' : 'Add Payment Method'}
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

export default AddPaymentScreen;