import { LanguageProvider } from './context/LanguageContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import AppRoutes from './navigation/AppRoutes.jsx';
export default function App(){return <LanguageProvider><AuthProvider><AppRoutes/></AuthProvider></LanguageProvider>;}
