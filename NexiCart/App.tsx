// App.js
import React, { useEffect, useState } from "react";
import "./global.css";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useAuthStore } from "./NexiCart/Stores/authStore";
import { AuthProvider } from "./NexiCart/Context/AuthContext";
import {StripeProvider} from '@stripe/stripe-react-native'

import HomeScreen from "./NexiCart/Screen/HomeScreen";
import CartScreen from "./NexiCart/Screen/CartScreen";
import ProductDetailScreen from "./NexiCart/Screen/ProductDetailScreen";
import ProfileScreen from "./NexiCart/Screen/ProfileScreen";
import SearchScreen from "./NexiCart/Screen/SearchScreen";
import CheckoutScreen from "./NexiCart/Screen/CheckoutScreen";
import LoginScreen from "./NexiCart/Screen/LoginScreen";
import RegisterScreen from "./NexiCart/Screen/RegisterScreen";
import ForgotPassword from "./NexiCart/Screen/ForgotPassword";
import EditProfileScreen from "./NexiCart/Screen/EditProfileScreen";
import OrdersScreen from "./NexiCart/Screen/OrdersScreen";
import AddressesScreen from "./NexiCart/Screen/AddressesScreen";
import PaymentMethodsScreen from "./NexiCart/Screen/PaymentMethodsScreen";
import NotificationsScreen from "./NexiCart/Screen/NotificationsScreen";
import HelpSupportScreen from "./NexiCart/Screen/HelpSupportScreen";
import AboutScreen from "./NexiCart/Screen/AboutScreen";
import AddAddressScreen from "./NexiCart/Screen/AddAddressScreen";
import AddPaymentScreen from "./NexiCart/Screen/AddPaymentScreen";
import OTPVerificationScreen from "./NexiCart/Screen/OTPVerificationScreen";
import ResetPasswordScreen from "./NexiCart/Screen/ResetPasswordScreen";
import OrderDetailsScreen from "./NexiCart/Screen/OrderDetailsScreen";
import { Text, View } from "react-native";
import SplashScreen from 'react-native-splash-screen'

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const BottomTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === "Home") iconName = "home";
          else if (route.name === "Search") iconName = "search";
          else if (route.name === "Cart") iconName = "shopping-cart";
          else if (route.name === "Profile")
            iconName = focused ? "person" : "person-outline";

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#6366f1",
        tabBarInactiveTintColor: "#9ca3af",
        tabBarStyle: {
          backgroundColor: "white",
          borderTopWidth: 1,
          borderTopColor: "#f3f4f6",
          paddingVertical: 8,
          height: 80,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
          marginTop: 4,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="Cart" component={CartScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

const App = () => {
  const { token, loadAuth } = useAuthStore();
  const [isReady, setIsReady] = useState(false);

  useEffect(()=>{
    SplashScreen.hide()
  },[])

  useEffect(() => {
    const init = async () => {
      await loadAuth();
      setIsReady(true);
    };
    init();
  }, []);

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Loading...</Text>
      </View>
    ); // Simple loading indicator
  }

  return (
    <StripeProvider publishableKey="pk_test_51RuBK8AO9rlhSh7acvfRnMoOOWapQz5v0R944wttoYjGQQCgCCwjiwGrePlouOROew5E10x4qQQL4o8QB21nhgyg00CkRKTJcd">
    <AuthProvider>
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{ headerShown: false }}
        initialRouteName={token ? "Main" : "Login"}
      >
        {token ? (
          <>
            {/* Authenticated Screens */}
            <Stack.Screen name="Main" component={BottomTabs} />
            <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
            <Stack.Screen name="Checkout" component={CheckoutScreen} />
            <Stack.Screen name="EditProfile" component={EditProfileScreen} />
            <Stack.Screen name="Orders" component={OrdersScreen} />
            <Stack.Screen name="AddAddress" component={AddAddressScreen} />
            <Stack.Screen name="PaymentMethods" component={PaymentMethodsScreen} />
            <Stack.Screen name="Addresses" component={AddressesScreen} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} />
            <Stack.Screen name="About" component={AboutScreen} />
            <Stack.Screen name="HelpSupport" component={HelpSupportScreen} />
            <Stack.Screen name="AddPayment" component={AddPaymentScreen} />
            <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
          </>
        ) : (
          <>
            {/* Authentication Screens */}
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
            <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} />
            <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
    </AuthProvider>
    </StripeProvider>
  );
};

export default App;