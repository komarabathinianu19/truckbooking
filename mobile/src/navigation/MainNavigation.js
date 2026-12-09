import TruckEntry from '../screens/trucks/TruckEntry';
import {useAuth} from '../context/AuthContext';
import React from 'react'; import { createNativeStackNavigator } from '@react-navigation/native-stack'; import HomeScreen from '../screens/HomeScreen'; import { useLanguage } from '../context/LanguageContext';
import ProfileScreen from '../screens/profile/ProfileScreen'; import AadhaarConsentScreen from '../screens/profile/AadhaarConsentScreen'; import AadhaarEntryScreen from '../screens/profile/AadhaarEntryScreen'; import AadhaarOTPScreen from '../screens/profile/AadhaarOTPScreen';
import IdentityReviewScreen from '../screens/profile/IdentityReviewScreen'; import VerificationSuccessScreen from '../screens/profile/VerificationSuccessScreen';
import VerificationMethodScreen from '../screens/profile/VerificationMethodScreen'; import ManualConsentScreen from '../screens/profile/manual/ManualConsentScreen';
import ManualContinueScreen from '../screens/profile/manual/ManualContinueScreen';
const Stack = createNativeStackNavigator();
// Verification screens live in the authenticated stack only; RootNavigation never mounts them for logged-out users.
export default function MainNavigation(){ const { t } = useLanguage(); const {user}=useAuth();
 return <Stack.Navigator initialRouteName="Home"><Stack.Screen name="TruckBooking" component={TruckEntry} options={{title:t('truckBooking')}}/><Stack.Screen name="Home" component={HomeScreen} options={{ headerShown:false }}/>
  <Stack.Screen name="TruckAvailability" component={TruckEntry} options={{ title:t('truckAvailability') }}/><Stack.Screen name="Profile" component={ProfileScreen} options={{ title:t('profile.navLabel') }}/>
  <Stack.Screen name="VerificationMethod" component={VerificationMethodScreen} options={{ title:t('verificationMethods.title') }}/>
  <Stack.Screen name="ManualConsent" component={ManualConsentScreen} options={{ title:t('selfieOnly.title') }}/>
  
  <Stack.Screen name="ManualContinue" component={ManualContinueScreen} options={{ title:t('selfieOnly.title'), headerBackVisible:false, gestureEnabled:false }}/>
  <Stack.Screen name="AadhaarConsent" component={AadhaarConsentScreen} options={{ title:t('aadhaar.consentTitle') }}/><Stack.Screen name="AadhaarEntry" component={AadhaarEntryScreen} options={{ title:t('aadhaar.title') }}/>
  <Stack.Screen name="AadhaarOTP" component={AadhaarOTPScreen} options={{ title:t('aadhaar.otpTitle') }}/><Stack.Screen name="IdentityReview" component={IdentityReviewScreen} options={{ title:t('aadhaar.reviewDetails'), headerBackVisible:false, gestureEnabled:false }}/>
  <Stack.Screen name="VerificationSuccess" component={VerificationSuccessScreen} options={{ title:t('aadhaar.success'), headerBackVisible:false, gestureEnabled:false }}/></Stack.Navigator>; }
