import { useAuth as useTruckHiveAuth } from '../../context/AuthContext.jsx';
import { isMockAdmin } from '../../mock/services/session.mock.js';
// Read-only view of the existing provider. No second session or account store.
export function useAuth() {
  const { user, initializing, isAuthenticated } = useTruckHiveAuth();
  return { user, loading: initializing, isVerified: isAuthenticated && user?.mobileVerified === true, isAdmin: isAuthenticated && isMockAdmin(user) };
}
