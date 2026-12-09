import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { authPath } from './entryPaths.js';
export default function ProtectedRoute({ children }){ const { isAuthenticated } = useAuth(); const {pathname}=useLocation(); return isAuthenticated ? children : <Navigate to={authPath('/login',pathname)} replace/>; }
