import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import AppRoutes from './navigation/AppRoutes.jsx';
import appStyles from './index.css?inline';
import publicStyles from './marketing/publicStyles.js';
import { isPublicPath } from './navigation/entryPaths.js';
function Surfaces(){
  const { pathname } = useLocation();
  const publicPage = isPublicPath(pathname);
  useLayoutEffect(() => {
    const style = document.createElement('style');
    style.id = 'truckhive-active-surface';
    style.textContent = publicPage ? publicStyles : appStyles;
    document.head.appendChild(style);
    return () => style.remove();
  }, [publicPage]);
  return <AppRoutes/>;
}
export default function App(){return <LanguageProvider><AuthProvider><Surfaces/></AuthProvider></LanguageProvider>;}
