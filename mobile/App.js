import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LanguageProvider } from './src/context/LanguageContext';
import { AuthProvider } from './src/context/AuthContext';
import RootNavigation from './src/navigation/RootNavigation';
export default function App(){ return <SafeAreaProvider><LanguageProvider><AuthProvider><StatusBar style="dark"/><RootNavigation/></AuthProvider></LanguageProvider></SafeAreaProvider>; }
