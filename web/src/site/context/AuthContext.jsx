import { useAuth as useHiveAuth } from '../../context/AuthContext.jsx';
import { isMockAdmin } from '../../mock/services/session.mock.js';

// The website pages read this small shape. It is filled from TruckHive's real auth context,
// so the site always matches the signed-in state of the app.
export function useAuth() {
  const { user, isAuthenticated, logout } = useHiveAuth();
  return { user, isVerified: isAuthenticated, isAdmin: isAuthenticated && isMockAdmin(user), loading: false, logout };
}
