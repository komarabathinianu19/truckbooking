import PublicWebsite from '../marketing/PublicWebsite.jsx';
import {isPublicPath,readDestination} from './entryPaths.js';
import TruckEntry from '../pages/trucks/TruckEntry.jsx';
import {isMockAdmin} from '../mock/services/session.mock.js';
import DevReviewPage from '../pages/profile/manual/DevReviewPage.jsx';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import {useEffect,useState} from 'react';
import HiveSplash from '../components/common/HiveSplash.jsx';
import {startupStage} from './startupStage.js';
import ProtectedRoute from './ProtectedRoute.jsx';
import AuthLayout from '../layouts/AuthLayout.jsx'; import MainLayout from '../layouts/MainLayout.jsx';
import LanguagePage from '../pages/LanguagePage.jsx'; import LoginPage from '../pages/LoginPage.jsx'; import OTPVerificationPage from '../pages/OTPVerificationPage.jsx';
import HomePage from '../pages/HomePage.jsx'; import ProfilePage from '../pages/profile/ProfilePage.jsx';
import AadhaarConsentPage from '../pages/profile/AadhaarConsentPage.jsx'; import AadhaarEntryPage from '../pages/profile/AadhaarEntryPage.jsx'; import AadhaarOTPPage from '../pages/profile/AadhaarOTPPage.jsx';
import VerificationMethodPage from '../pages/profile/VerificationMethodPage.jsx'; import ManualConsentPage from '../pages/profile/manual/ManualConsentPage.jsx';
import ManualContinuePage from '../pages/profile/manual/ManualContinuePage.jsx';
import IdentityReviewPage from '../pages/profile/IdentityReviewPage.jsx'; import VerificationSuccessPage from '../pages/profile/VerificationSuccessPage.jsx';
export default function AppRoutes(){ const { initializing, isAuthenticated, error, user, loading, retryStorage, recoveryReason, recoveryCategory } = useAuth(); const { hasChosen, t } = useLanguage();
 const [languageConfirmed,setLanguageConfirmed]=useState(false);
 const location=useLocation(), navigate=useNavigate();
 const [minDone,setMinDone]=useState(false);useEffect(()=>{const timer=setTimeout(()=>setMinDone(true),1400);return()=>clearTimeout(timer);},[]);
 if(isPublicPath(location.pathname)) return <PublicWebsite/>;
 const stage=startupStage({initializing,minDone,recoveryRequired:error==='storage.recoveryRequired',languageConfirmed});
 if(stage==='splash') return <HiveSplash/>;
 if(stage==='recovery') return <main role="alert" className="p-6 space-y-4"><h1>{t('storage.recoveryTitle')}</h1><p>{t(error)}</p><p>{t('storage.affected')}: {t('storage.categories.'+recoveryCategory)}</p><p>{t('storage.restricted')}</p><p className="text-sm">{recoveryReason}</p><button type="button" disabled={loading} onClick={retryStorage}>{t(loading?'loading':'storage.retry')}</button></main>;
 if(stage==='language') return <AuthLayout><LanguagePage onContinue={()=>{setLanguageConfirmed(true);if(location.pathname==='/language') navigate('/login',{replace:true});}}/></AuthLayout>;
 if(isAuthenticated&&isMockAdmin(user)) return <Routes><Route path="/admin" element={<DevReviewPage/>}/><Route path="*" element={<Navigate to="/admin" replace/>}/></Routes>;
 const guest = el => isAuthenticated ? <Navigate to={readDestination(location.search)} replace/> : el;
 return <Routes>
  
  <Route path="/register" element={<Navigate to="/login" replace/>}/><Route path="/access" element={<Navigate to="/login" replace/>}/><Route path="/dashboard" element={<Navigate to="/home" replace/>}/><Route path="/trucks" element={<Navigate to="/truck-booking" replace/>}/>
  <Route element={<AuthLayout/>}>
   <Route path="/language" element={guest(<LanguagePage/>)}/>
   <Route path="/login" element={guest(hasChosen?<LoginPage/>:<Navigate to="/language" replace/>)}/>
   <Route path="/verify-otp" element={guest(<OTPVerificationPage/>)}/></Route>
  <Route element={<ProtectedRoute><MainLayout/></ProtectedRoute>}>
   <Route path="/truck-booking" element={<TruckEntry key="booking" booking/>}/><Route path="/home" element={<HomePage/>}/>
   <Route path="/truck-availability" element={<TruckEntry key="availability"/>}/><Route path="/profile" element={<ProfilePage/>}/>
   <Route path="/profile/verify" element={<VerificationMethodPage/>}/><Route path="/profile/verify/automatic" element={<AadhaarConsentPage/>}/>
   <Route path="/profile/verify/manual" element={<ManualConsentPage/>}/><Route path="/profile/verify/manual/details" element={<Navigate to="/profile/verify/manual" replace/>}/><Route path="/profile/verify/manual/document" element={<Navigate to="/profile/verify/manual" replace/>}/>
   <Route path="/profile/verify/manual/upload" element={<Navigate to="/profile/verify/manual" replace/>}/><Route path="/profile/verify/manual/confirm" element={<Navigate to="/profile/verify/manual" replace/>}/><Route path="/profile/verify/manual/continue" element={<ManualContinuePage/>}/><Route path="/profile/verify/aadhaar" element={<AadhaarEntryPage/>}/><Route path="/profile/verify/otp" element={<AadhaarOTPPage/>}/>
   <Route path="/profile/verify/review" element={<IdentityReviewPage/>}/><Route path="/profile/verify/success" element={<VerificationSuccessPage/>}/></Route>
  <Route path="*" element={<Navigate to="/" replace/>}/></Routes>; }
