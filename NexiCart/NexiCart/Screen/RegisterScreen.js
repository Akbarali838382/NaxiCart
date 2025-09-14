// screens/RegisterScreen.js
import React, { useState } from 'react';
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
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuthStore } from '../Stores/authStore';
import LinearGradient from 'react-native-linear-gradient';

const RegisterScreen = ({ navigation }) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [acceptTerms, setAcceptTerms] = useState(false);

    const { register, loading } = useAuthStore();

    const fadeAnim = React.useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
        }).start();
    }, []);

    const updateField = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Name is required';
        }

        if (!formData.email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 8) {
            newErrors.password = 'Password must be at least 8 characters';
        }

        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your password';
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        if (!acceptTerms) {
            newErrors.terms = 'Please accept terms and conditions';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

      

 const handleRegister = async () => {
  setErrors({});
  if (!validateForm()) return;

  try {
    const result = await register(formData.name, formData.email, formData.password);

    if (result.success) {
      navigation.replace("Main");
    } else {
      if (result.error.toLowerCase().includes("email")) {
        setErrors(prev => ({ ...prev, email: result.error }));
      } else if (result.error.toLowerCase().includes("password")) {
        setErrors(prev => ({ ...prev, password: result.error }));
      } else {
        setErrors(prev => ({ ...prev, general: result.error }));
      }
    }
  } catch (err) {
    console.error("❌ Unexpected registration error:", err);
    setErrors(prev => ({ ...prev, general: "Something went wrong. Please try again." }));
  }
};


    return (
        <SafeAreaView className="flex-1 bg-white">
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
                    <Animated.View
                        style={{ opacity: fadeAnim }}
                        className="flex-1 px-6 pt-16"
                    >
                        {/* Header */}
                        <TouchableOpacity
                            onPress={() => navigation.goBack()}
                            className="self-start mb-8"
                        >
                            <Icon name="arrow-back" size={24} color="#374151" />
                        </TouchableOpacity>

                        <View className="mb-12">
                            <Text className="text-3xl font-bold text-gray-800 mb-2">
                                Create Account
                            </Text>
                            <Text className="text-gray-600 text-lg">
                                Join NexiCart and start shopping!
                            </Text>
                        </View>

                        {/* Form */}
                        <View className="space-y-5 mb-6">
                            {/* Name Input */}
                            <View>
                                <Text className="text-gray-700 font-semibold mb-2">Full Name</Text>
                                <View className={`flex-row items-center bg-gray-50 rounded-2xl px-4 mb-2 py-2 border-2 ${errors.name ? 'border-red-500' : 'border-transparent'
                                    }`}>
                                    <Icon name="person" size={24} color="#9ca3af" />
                                    <TextInput
                                        value={formData.name}
                                        onChangeText={(text) => updateField('name', text)}
                                        placeholder="Enter your full name"
                                        className="flex-1 ml-3 text-gray-800 text-base"
                                        placeholderTextColor="#9ca3af"
                                    />
                                </View>
                                {errors.name && (
                                    <Text className="text-red-500 text-sm mt-1 ml-2">{errors.name}</Text>
                                )}
                            </View>

                            {/* Email Input */}
                            <View>
                                <Text className="text-gray-700 font-semibold mb-2">Email Address</Text>
                                <View className={`flex-row items-center bg-gray-50 rounded-2xl px-4 mb-2 py-2 border-2 ${errors.email ? 'border-red-500' : 'border-transparent'
                                    }`}>
                                    <Icon name="email" size={24} color="#9ca3af" />
                                    <TextInput
                                        value={formData.email}
                                        onChangeText={(text) => updateField('email', text)}
                                        placeholder="Enter your email"
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                        className="flex-1 ml-3 text-gray-800 text-base"
                                        placeholderTextColor="#9ca3af"
                                    />
                                </View>
                                {errors.email && (
                                    <Text className="text-red-500 text-sm mt-1 ml-2">{errors.email}</Text>
                                )}
                            </View>

                            {/* Password Input */}
                            <View>
                                <Text className="text-gray-700 font-semibold mb-2">Password</Text>
                                <View className={`flex-row items-center bg-gray-50 rounded-2xl px-4 mb-2 py-2 border-2 ${errors.password ? 'border-red-500' : 'border-transparent'
                                    }`}>
                                    <Icon name="lock" size={24} color="#9ca3af" />
                                    <TextInput
                                        value={formData.password}
                                        onChangeText={(text) => updateField('password', text)}
                                        placeholder="Create a password"
                                        secureTextEntry={!showPassword}
                                        className="flex-1 ml-3 text-gray-800 text-base"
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

                            {/* Confirm Password Input */}
                            <View>
                                <Text className="text-gray-700 font-semibold mb-2">Confirm Password</Text>
                                <View className={`flex-row items-center bg-gray-50 rounded-2xl px-4 mb-2 py-2 border-2 ${errors.confirmPassword ? 'border-red-500' : 'border-transparent'
                                    }`}>
                                    <Icon name="lock" size={24} color="#9ca3af" />
                                    <TextInput
                                        value={formData.confirmPassword}
                                        onChangeText={(text) => updateField('confirmPassword', text)}
                                        placeholder="Confirm your password"
                                        secureTextEntry={!showConfirmPassword}
                                        className="flex-1 ml-3 text-gray-800 text-base"
                                        placeholderTextColor="#9ca3af"
                                    />
                                    <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                                        <Icon
                                            name={showConfirmPassword ? "visibility" : "visibility-off"}
                                            size={24}
                                            color="#9ca3af"
                                        />
                                    </TouchableOpacity>
                                </View>
                                {errors.confirmPassword && (
                                    <Text className="text-red-500 text-sm mt-1 ml-2">{errors.confirmPassword}</Text>
                                )}
                            </View>

                            {/* Terms and Conditions */}
                            <View className="flex-row items-start pt-4">
                                <TouchableOpacity
                                    onPress={() => setAcceptTerms(!acceptTerms)}
                                    className="mr-3"
                                >
                                    <Icon
                                        name={acceptTerms ? "check-box" : "check-box-outline-blank"}
                                        size={24}
                                        color={acceptTerms ? "#6366f1" : "#9ca3af"}
                                    />
                                </TouchableOpacity>
                                <View className="flex-1">
                                    <Text className="text-gray-700 text-sm leading-relaxed">
                                        I agree to the{' '}
                                        <Text className="text-indigo-500 font-semibold">Terms of Service</Text>
                                        {' '}and{' '}
                                        <Text className="text-indigo-500 font-semibold">Privacy Policy</Text>
                                    </Text>
                                    {errors.terms && (
                                        <Text className="text-red-500 text-sm mt-1">{errors.terms}</Text>
                                    )}
                                </View>
                            </View>
                        </View>

                        {/* Register Button */}
                        <TouchableOpacity onPress={handleRegister} disabled={loading}>
                            {loading ? (
                                <View className="py-4 rounded-2xl mb-6 bg-gray-300 flex-row items-center justify-center">
                                    <Icon name="hourglass-empty" size={24} color="#9ca3af" />
                                    <Text className="font-bold text-lg ml-2 text-gray-500">
                                        Creating Account...
                                    </Text>
                                </View>
                            ) : (
                                <View className="rounded-2xl overflow-hidden mb-6">
                                    <LinearGradient
                                        colors={['#6366f1', '#9333ea']} // indigo-500 → purple-600
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                    >
                                        <View className="py-4 flex-row items-center justify-center">
                                            <Text className="font-bold text-lg text-white">Create Account</Text>
                                        </View>
                                    </LinearGradient>
                                </View>
                            )}
                        </TouchableOpacity>


                        {/* Sign In Link */}
                        <View className="flex-row justify-center items-center pb-6">
                            <Text className="text-gray-600">Already have an account? </Text>
                            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                                <Text className="text-indigo-500 font-semibold">Sign In</Text>
                            </TouchableOpacity>
                        </View>
                    </Animated.View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default RegisterScreen