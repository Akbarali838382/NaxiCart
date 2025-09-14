import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuthStore } from '../Stores/authStore';
import { useNavigation } from "@react-navigation/native";

const ResetPasswordScreen = ({ route }) => {
  const { email, otp, verified } = route.params || {};
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const isMounted = useRef(true);
  const navigation = useNavigation();

  const { updatePassword } = useAuthStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!email || !otp || !verified) {
      Alert.alert(
        'Invalid Access',
        'Please verify your email first before resetting password.',
        [{ text: 'Go Back', onPress: () => navigation.goBack() }]
      );
      return;
    }

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    return () => {
      isMounted.current = false;
    };
  }, [email, otp, verified]);

  const handleResetPassword = async () => {
    if (!newPassword || !confirmPassword) {
      Alert.alert('Missing Fields', 'Please fill in both password fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      const response = await updatePassword(email, otp, newPassword);

      if (response.success) {
        Alert.alert(
          'Password Reset Successful!',
          'Your password has been updated successfully. Please log in with your new password.',
          [
            {
              text: 'Go to Login',
              onPress: () => {
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'Login' }],
                });
              },
            },
          ]
        );
      } else {
        Alert.alert('Update Failed', response.error || 'Failed to update password. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const isFormValid = newPassword && confirmPassword && newPassword === confirmPassword;

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView 
        className="flex-1" 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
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
            Reset Password
          </Text>
        </View>

        <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
          <Animated.View style={{ opacity: fadeAnim }}>
            {/* Icon and Title */}
            <View className="items-center mb-8 mt-4">
              <View className="w-24 h-24 bg-green-100 rounded-3xl items-center justify-center mb-6">
                <Icon name="lock-reset" size={48} color="#10b981" />
              </View>
              <Text className="text-3xl font-bold text-gray-900 mb-4 text-center">
                Create New Password
              </Text>
              <Text className="text-gray-600 text-center text-base">
                Enter and confirm your new password
              </Text>
            </View>

            {/* New Password Input */}
            <View className="mb-4">
              <Text className="text-sm font-semibold text-gray-700 mb-2">
                New Password
              </Text>
              <View className="relative">
                <TextInput
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="Enter your new password"
                  secureTextEntry={!showNewPassword}
                  editable={!isLoading}
                  className="w-full px-4 py-4 pr-12 border-2 border-gray-200 rounded-xl text-base text-gray-900 bg-gray-50"
                />
                <TouchableOpacity
                  onPress={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-4 top-4"
                  disabled={isLoading}
                >
                  <Icon
                    name={showNewPassword ? "visibility-off" : "visibility"}
                    size={24}
                    color="#6b7280"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Confirm Password Input */}
            <View className="mb-8">
              <Text className="text-sm font-semibold text-gray-700 mb-2">
                Confirm New Password
              </Text>
              <View className="relative">
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Confirm your new password"
                  secureTextEntry={!showConfirmPassword}
                  editable={!isLoading}
                  className="w-full px-4 py-4 pr-12 border-2 border-gray-200 rounded-xl text-base text-gray-900 bg-gray-50"
                />
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-4"
                  disabled={isLoading}
                >
                  <Icon
                    name={showConfirmPassword ? "visibility-off" : "visibility"}
                    size={24}
                    color="#6b7280"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Reset Password Button */}
            <TouchableOpacity
              onPress={handleResetPassword}
              disabled={isLoading || !isFormValid}
              className={`py-4 rounded-xl mb-6 shadow-sm ${
                isLoading || !isFormValid
                  ? 'bg-gray-300'
                  : 'bg-green-600'
              }`}
            >
              <View className="flex-row items-center justify-center">
                <Text className={`font-bold text-base ${
                  isLoading || !isFormValid ? 'text-gray-500' : 'text-white'
                }`}>
                  {isLoading ? 'Updating Password...' : 'Update Password'}
                </Text>
              </View>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ResetPasswordScreen;
