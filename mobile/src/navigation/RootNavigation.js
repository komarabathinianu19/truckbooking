import {isMockAdmin} from '../mock/services/session.mock.js';
import DevReviewScreen from '../screens/profile/manual/DevReviewScreen';
import {View,Text,Pressable} from 'react-native'; import React, { useEffect, useState } from 'react'; import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext'; import { useLanguage } from '../context/LanguageContext';
import SplashScreen from '../screens/SplashScreen'; import LanguageScreen from '../screens/LanguageScreen';
import {startupStage} from './startupStage.js'; import AuthNavigation from './AuthNavigation'; import MainNavigation from './MainNavigation';
// The only NavigationContainer. Switching on auth state discards the auth stack, so Android back cannot return to the OTP flow.
export default function RootNavigation(){ const { initializing, isAuthenticated, error, loading, retryStorage, recoveryCategory,recoveryReason,user } = useAuth(); const { ready,t } = useLanguage(); const [minDone,setMinDone]=useState(false); const [languageConfirmed,setLanguageConfirmed]=useState(false);
 useEffect(()=>{ const id=setTimeout(()=>setMinDone(true),1400); return ()=>clearTimeout(id); },[]);
 const stage=startupStage({initializing,ready,minDone,recoveryRequired:error==='storage.recoveryRequired',languageConfirmed});
 if(stage==='splash') return <SplashScreen/>;
 if(stage==='recovery') return <View style={{flex:1,justifyContent:'center',padding:24,backgroundColor:'#F6F8FC'}}><Text accessibilityRole="alert" style={{fontSize:22,fontWeight:'700',color:'#082F59',marginBottom:12}}>{t('storage.recoveryTitle')}</Text><Text>{t(error)}</Text><Text>{t('storage.affected')}: {t('storage.categories.'+recoveryCategory)}</Text><Text>{t('storage.restricted')}</Text><Text selectable style={{marginTop:12,color:'#475569'}}>Code: {recoveryReason}</Text><Pressable disabled={loading} onPress={retryStorage} style={{padding:12,marginTop:12,backgroundColor:'#087f75'}}><Text style={{color:'white'}}>{t(loading?'loading':'storage.retry')}</Text></Pressable></View>;
 if(stage==='language') return <LanguageScreen onContinue={()=>setLanguageConfirmed(true)}/>;
 if(isAuthenticated&&isMockAdmin(user))return <DevReviewScreen/>;
 return <NavigationContainer>{isAuthenticated?<MainNavigation/>:<AuthNavigation/>}</NavigationContainer>; }
