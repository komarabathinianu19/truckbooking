import React from 'react'; import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LanguageScreen from '../screens/LanguageScreen'; import LoginScreen from '../screens/LoginScreen'; import OTPVerificationScreen from '../screens/OTPVerificationScreen'; import { useLanguage } from '../context/LanguageContext';
const Stack = createNativeStackNavigator();
export default function AuthNavigation(){ const { hasChosen } = useLanguage();
 return <Stack.Navigator initialRouteName={hasChosen?'Login':'Language'} screenOptions={{ headerShown:false }}><Stack.Screen name="Language" component={LanguageScreen}/><Stack.Screen name="Login" component={LoginScreen}/><Stack.Screen name="OTP" component={OTPVerificationScreen}/></Stack.Navigator>; }
