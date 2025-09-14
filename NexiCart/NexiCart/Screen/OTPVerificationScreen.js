import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuthStore } from '../Stores/authStore';
import { useNavigation } from "@react-navigation/native";

const OTPVerificationScreen = ({ route }) => {
  const { email } = route.params || { email: 'user@example.com' };
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const isMounted = useRef(true);
  const navigation = useNavigation();

  useEffect(() => {
    console.log('🔄 OTPVerificationScreen mounted with email:', email);
    return () => {
      console.log('🔄 OTPVerificationScreen unmounted');
      isMounted.current = false;
    };
  }, [email]);

  const { verifyOTP, sendResetOTP, loading } = useAuthStore();
  const otpRefs = useRef([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    // Timer countdown
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleOtpChange = (value, index) => {
    // Only allow single digit
    if (value.length > 1) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-move to next input
    if (value && index < otp.length - 1 && otpRefs.current[index + 1]) {
      otpRefs.current[index + 1].focus();
    }
  };

  const handleKeyPress = (e, index) => {
    // Handle backspace to move to previous input
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      if (otpRefs.current[index - 1]) {
        otpRefs.current[index - 1].focus();
      }
    }
  };

  const handleVerifyOtp = async () => {
    const otpString = otp.join('');
    
    if (otpString.length !== 6) {
      Alert.alert('Invalid OTP', 'Please enter the complete 6-digit code');
      return;
    }

    setIsLoading(true);
    
    try {
      console.log('🔑 Verifying OTP for:', email);
      console.log('🔑 OTP Code:', otpString);
      
      const response = await verifyOTP(email, otpString);
      
      console.log('📥 OTP Verification Response:', response);
      
      if (response.success) {
        console.log('✅ OTP verified successfully');
        
        Alert.alert(
          'Success!', 
          'OTP verified successfully. You can now reset your password.',
          [
            {
              text: 'Continue',
              onPress: () => {
                // Navigate to Reset Password with both email and verified OTP
                navigation.navigate('ResetPassword', { 
                  email, 
                  otp: otpString,
                  verified: true 
                });
              }
            }
          ]
        );
      } else {
        console.log('❌ OTP verification failed:', response.error);
        Alert.alert(
          'Invalid OTP', 
          response.error || 'Please check the code and try again'
        );
        // Clear OTP inputs and focus first input
        setOtp(['', '', '', '', '', '']);
        setTimeout(() => {
          if (otpRefs.current[0]) {
            otpRefs.current[0].focus();
          }
        }, 100);
      }
    } catch (error) {
      console.log('💥 OTP verification error:', error);
      
      // More specific error handling
      let errorMessage = 'An unexpected error occurred. Please try again.';
      
      if (error.response) {
        // Server responded with error status
        console.log('Server error response:', error.response.data);
        errorMessage = error.response.data?.message || 'Server error occurred';
      } else if (error.request) {
        // Network error
        console.log('Network error:', error.request);
        errorMessage = 'Network error. Please check your internet connection.';
      } else {
        console.log('Other error:', error.message);
        errorMessage = error.message || 'An unexpected error occurred';
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    console.log('🔄 Resending OTP to:', email);
    
    // Reset timer and UI
    setTimer(60);
    setCanResend(false);
    setOtp(['', '', '', '', '', '']);
    
    // Focus first input
    setTimeout(() => {
      if (otpRefs.current[0]) {
        otpRefs.current[0].focus();
      }
    }, 100);
    
    try {
      const response = await sendResetOTP(email);
      
      if (response.success) {
        Alert.alert('OTP Sent', 'A new verification code has been sent to your email');
      } else {
        Alert.alert('Error', response.error || 'Failed to resend OTP');
        // If resend fails, allow immediate retry
        setCanResend(true);
        setTimer(0);
      }
    } catch (error) {
      console.log('💥 Resend OTP error:', error);
      Alert.alert('Error', 'Failed to resend OTP. Please try again.');
      setCanResend(true);
      setTimer(0);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const isOtpComplete = otp.join('').length === 6;

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="px-6 py-4 flex-row items-center">
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
          className="p-2 -ml-2"
          disabled={isLoading}
        >
          <Icon name="arrow-back" size={24} color="#374151" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-gray-800 ml-2">
          Verify Email
        </Text>
      </View>
      
      {/* Main Content */}
      <View className="flex-1 px-6 justify-center">
        <Animated.View style={{ opacity: fadeAnim }}>
          {/* Icon and Title */}
          <View className="items-center mb-8">
            <View className="w-24 h-24 bg-blue-100 rounded-3xl items-center justify-center mb-6">
              <Icon name="verified-user" size={48} color="#3b82f6" />
            </View>
            <Text className="text-3xl font-bold text-gray-900 mb-4 text-center">
              Enter Verification Code
            </Text>
            <Text className="text-gray-600 text-center text-base mb-2">
              We sent a 6-digit code to:
            </Text>
            <Text className="text-blue-600 font-semibold text-base">
              {email}
            </Text>
          </View>
          
          {/* OTP Input Fields */}
          <View className="flex-row justify-between mb-8 px-2">
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => (otpRefs.current[index] = ref)}
                value={digit}
                onChangeText={(value) => handleOtpChange(value, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                keyboardType="numeric"
                maxLength={1}
                editable={!isLoading}
                className="w-12 h-14 border-2 rounded-xl text-center text-2xl font-bold text-gray-900"
                style={{
                  borderColor: digit ? '#3b82f6' : '#d1d5db',
                  backgroundColor: digit ? '#eff6ff' : '#f9fafb',
                }}
              />
            ))}
          </View>
          
          {/* Timer/Resend Section */}
          <View className="items-center mb-8">
            {!canResend ? (
              <View className="flex-row items-center">
                <Icon name="access-time" size={20} color="#6b7280" />
                <Text className="text-gray-600 ml-2 text-sm">
                  Resend code in {formatTime(timer)}
                </Text>
              </View>
            ) : (
              <TouchableOpacity 
                onPress={handleResendOtp}
                disabled={loading}
                className="py-2 px-4"
              >
                <Text className="text-blue-600 font-semibold text-base">
                  {loading ? 'Sending...' : 'Resend Code'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
          
          {/* Verify Button */}
          <TouchableOpacity
            onPress={handleVerifyOtp}
            disabled={isLoading || !isOtpComplete}
            className={`py-4 rounded-xl mb-6 shadow-sm ${
              isLoading || !isOtpComplete
                ? 'bg-gray-300' 
                : 'bg-blue-600'
            }`}
          >
            <View className="flex-row items-center justify-center">
              {isLoading && (
                <Icon name="hourglass-empty" size={20} color="#ffffff" className="mr-2" />
              )}
              <Text className={`font-bold text-base ${
                isLoading || !isOtpComplete ? 'text-gray-500' : 'text-white'
              }`}>
                {isLoading ? 'Verifying...' : 'Verify Code'}
              </Text>
            </View>
          </TouchableOpacity>
          
          {/* Help Text */}
          <Text className="text-gray-500 text-center text-sm leading-relaxed">
            Didn't receive the code? Check your spam folder or contact support if the issue persists.
          </Text>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
};

export default OTPVerificationScreen;