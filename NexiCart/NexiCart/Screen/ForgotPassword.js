import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useAuthStore } from '../Stores/authStore'; // Import Zustand store

const ForgotPasswordScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [error, setError] = useState('');

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const sendResetOTP = useAuthStore((state) => state.sendResetOTP);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const validateEmail = (email) => {
    return /\S+@\S+\.\S+/.test(email);
  };

  const handleSendReset = async () => {
    if (!email) {
      setError('Please enter your email address');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      console.log("👉 Sending email for reset:", email);
      const response = await sendResetOTP(email);
      setIsLoading(false);
      if (response.success) {
        setEmailSent(true);
      } else {
        setError(response.error);
      }
    } catch (err) {
      setIsLoading(false);
      setError('An unexpected error occurred');
    }
  };

  const handleResendEmail = async () => {
    setIsLoading(true);
    try {
      const response = await sendResetOTP(email);
      setIsLoading(false);
      if (response.success) {
        Alert.alert('Email Sent', 'A new OTP has been sent to your email!');
      } else {
        setError(response.error);
      }
    } catch (err) {
      setIsLoading(false);
      setError('An unexpected error occurred');
    }
  };

  if (emailSent) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 px-6 justify-center">
          <Animated.View style={{ opacity: fadeAnim }} className="items-center">
            <View className="w-24 h-24 bg-green-100 rounded-full items-center justify-center mb-8">
              <Icon name="mark-email-read" size={48} color="#10b981" />
            </View>
            <Text className="text-3xl font-bold text-gray-800 text-center mb-4">
              Check Your Email
            </Text>
            <Text className="text-gray-600 text-center text-lg mb-2">
              We've sent a verification code to:
            </Text>
            <Text className="text-indigo-600 font-semibold text-lg mb-8 text-center">
              {email}
            </Text>
            <Text className="text-gray-500 text-center mb-8 leading-relaxed">
              Enter the 6-digit code we sent to your email to verify your identity.
              If you don't see it, check your spam folder.
            </Text>
            <View className="w-full space-y-4">
              <TouchableOpacity
                onPress={() => navigation.navigate('OTPVerification', { email })}
                className="bg-indigo-500 py-4 rounded-2xl"
              >
                <Text className="text-white font-bold text-lg text-center">
                  Enter Verification Code
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleResendEmail}
                disabled={isLoading}
                className="bg-gray-100 py-4 rounded-2xl"
              >
                <Text className="text-gray-700 font-semibold text-lg text-center">
                  {isLoading ? 'Sending...' : 'Resend Email'}
                </Text>
              </TouchableOpacity>
            </View>
            <Text className="text-gray-400 text-center mt-6">
              Didn't receive the email? Wait 60 seconds before requesting again
            </Text>
            {error ? (
              <View className="flex-row items-center mt-4">
                <Icon name="error" size={16} color="#ef4444" />
                <Text className="text-red-500 text-sm ml-1">{error}</Text>
              </View>
            ) : null}
          </Animated.View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <View className="px-6 py-4 flex-row items-center">
          <TouchableOpacity onPress={() => navigation.goBack()} className="p-2 -ml-2">
            <Icon name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-gray-800 ml-2">
            Reset Password
          </Text>
        </View>
        <View className="flex-1 px-6 justify-center">
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }}
          >
            <View className="items-center mb-8">
              <View className="w-24 h-24 bg-indigo-100 rounded-3xl items-center justify-center mb-6">
                <Icon name="lock-reset" size={48} color="#6366f1" />
              </View>
              <Text className="text-3xl font-bold text-gray-800 mb-4">
                Forgot Password?
              </Text>
              <Text className="text-gray-600 text-center text-lg leading-relaxed">
                Enter your email address to receive a verification code to reset your password.
              </Text>
            </View>
            <View className="mb-8">
              <Text className="text-gray-700 font-semibold mb-3">Email Address</Text>
              <View
                className={`flex-row items-center bg-gray-50 rounded-2xl px-4 py-4 border-2 ${
                  error ? 'border-red-500' : 'border-transparent'
                }`}
              >
                <Icon name="email" size={24} color="#9ca3af" />
                <TextInput
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    if (error) setError('');
                  }}
                  placeholder="Enter your email address"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoFocus
                  className="flex-1 ml-3 text-gray-800 text-base"
                  placeholderTextColor="#9ca3af"
                />
                {email.length > 0 && (
                  <TouchableOpacity onPress={() => setEmail('')}>
                    <Icon name="close" size={20} color="#9ca3af" />
                  </TouchableOpacity>
                )}
              </View>
              {error ? (
                <View className="flex-row items-center mt-2 ml-2">
                  <Icon name="error" size={16} color="#ef4444" />
                  <Text className="text-red-500 text-sm ml-1">{error}</Text>
                </View>
              ) : null}
            </View>
            {isLoading || !email ? (
              <TouchableOpacity disabled className="py-4 rounded-2xl mb-6 bg-gray-300">
                <View className="flex-row items-center justify-center">
                  {isLoading && <Icon name="hourglass-empty" size={24} color="#9ca3af" />}
                  <Text className="font-bold text-lg ml-2 text-gray-500">
                    {isLoading ? 'Sending...' : 'Send Verification Code'}
                  </Text>
                </View>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={handleSendReset} className="mb-6 rounded-2xl overflow-hidden">
                <LinearGradient
                  colors={['#6366f1', '#8b5cf6']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  className="py-4"
                >
                  <View className="flex-row items-center justify-center">
                    <Text className="text-white font-bold text-lg ml-2">
                      Send Verification Code
                    </Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            )}
            <View className="flex-row justify-center items-center">
              <Text className="text-gray-600">Remember your password? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text className="text-indigo-500 font-semibold">Sign In</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
        <View className="px-6 py-6 bg-gray-50">
          <View className="flex-row items-center justify-center">
            <Icon name="help" size={20} color="#6b7280" />
            <Text className="text-gray-600 ml-2">Need help? </Text>
            <TouchableOpacity>
              <Text className="text-indigo-500 font-semibold">Contact Support</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ForgotPasswordScreen;