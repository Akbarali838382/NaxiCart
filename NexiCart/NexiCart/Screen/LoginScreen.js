// screens/LoginScreen.js
import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  Image,
  useColorScheme,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuthStore } from '../Stores/authStore';
import LinearGradient from 'react-native-linear-gradient';

// Tailwind + NativeWind responsive sizes
const { width } = Dimensions.get("window");
let fontSize = "text-base"; // default
if (width < 360) fontSize = "text-sm"; // small
else if (width > 414) fontSize = "text-lg"; // large/tablet

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const { login, loading } = useAuthStore();

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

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

  const handleLogin = async () => {
    setErrors({});
    const result = await login(email, password);

    if (result.success) {
      navigation.replace("Main");
    } else {
      setErrors({
        email: result.error,
        password: result.error,
      });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }}
            className="flex-1 px-6 pt-16"
          >
            {/* Header */}
            <View className="items-center mb-12">
              <Image
                source={require('../assets/Images/mylogo.png')}
                className="w-24 h-24 mb-6"
                resizeMode="contain"
              />
              <Text className={`font-bold mb-2 text-gray-900 dark:text-gray-100 ${fontSize === "text-lg" ? "text-4xl" : "text-3xl"}`}>
                Welcome Back!
              </Text>
              <Text className="text-gray-600 dark:text-gray-400 text-center text-lg">
                Sign in to your NexiCart account
              </Text>
            </View>

            {/* Form */}
            <View className="space-y-6 mb-8">
              {/* Email */}
              <View>
                <Text className="text-gray-700 dark:text-gray-200 font-semibold mb-2">Email Address</Text>
                <View
                  className={`flex-row items-center rounded-2xl px-4 py-4 border-2 
                  bg-gray-50 dark:bg-gray-800 
                  ${errors.email ? "border-red-500" : "border-transparent"}`}
                >
                  <Icon name="email" size={24} color="#9ca3af" />
                  <TextInput
                    value={email}
                    onChangeText={(text) => {
                      setEmail(text);
                      if (errors.email) setErrors({ ...errors, email: "" });
                    }}
                    placeholder="Enter your email"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    className="flex-1 ml-3 text-gray-900 dark:text-gray-100 text-base"
                    placeholderTextColor="#9ca3af"
                  />
                </View>
                {errors.email && (
                  <Text className="text-red-500 text-sm mt-1 ml-2">{errors.email}</Text>
                )}
              </View>

              {/* Password */}
              <View>
                <Text className="text-gray-700 dark:text-gray-200 font-semibold mb-2">Password</Text>
                <View
                  className={`flex-row items-center rounded-2xl px-4 py-4 border-2 
                  bg-gray-50 dark:bg-gray-800 
                  ${errors.password ? "border-red-500" : "border-transparent"}`}
                >
                  <Icon name="lock" size={24} color="#9ca3af" />
                  <TextInput
                    value={password}
                    onChangeText={(text) => {
                      setPassword(text);
                      if (errors.password) setErrors({ ...errors, password: "" });
                    }}
                    placeholder="Enter your password"
                    secureTextEntry={!showPassword}
                    className="flex-1 ml-3 text-gray-900 dark:text-gray-100 text-base"
                    placeholderTextColor="#9ca3af"
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                    <Icon
                      name={showPassword ? "visibility" : "visibility-off"}
                      size={24}
                      color="#9ca3af"
                    />
                  </TouchableOpacity>
                </View>
                {errors.password && (
                  <Text className="text-red-500 text-sm mt-1 ml-2">{errors.password}</Text>
                )}
              </View>

              {/* Forgot Password */}
              <TouchableOpacity className="self-end" onPress={() => navigation.navigate('ForgotPassword')}>
                <Text className="text-indigo-500 font-semibold">Forgot Password?</Text>
              </TouchableOpacity>
            </View>

            {/* Login Button */}
            <TouchableOpacity onPress={handleLogin} disabled={loading}>
              <View className="rounded-2xl overflow-hidden mb-6">
                <LinearGradient
                  colors={['#6366f1', '#9333ea']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <View className="py-4 flex-row items-center justify-center">
                    <Text className="font-bold text-lg text-white">
                      {loading ? "Signing In..." : "Sign In"}
                    </Text>
                  </View>
                </LinearGradient>
              </View>
            </TouchableOpacity>

            {/* Sign Up */}
            <View className="flex-row justify-center items-center">
              <Text className="text-gray-600 dark:text-gray-400">Don't have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text className="text-indigo-500 font-semibold">Sign Up</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default LoginScreen;
