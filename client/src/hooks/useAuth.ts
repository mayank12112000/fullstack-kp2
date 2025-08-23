import { useAuth as useAuthContext } from "../contexts/AuthContext";

// Re-export the useAuth hook from AuthContext for convenience
export const useAuth = useAuthContext;

// ✅ Check if user is authenticated
export function useIsAuthenticated() {
  const { user, isLoading } = useAuth();
  return { isAuthenticated: !!user, isLoading };
}

// ✅ Get current user role
export function useUserRole() {
  const { user } = useAuth();
  return user?.role || null;
}

// ✅ Check if user has a specific role
export function useIsRole(role: string) {
  const { user } = useAuth();
  return user?.role === role;
}

// ✅ Check if user has access from allowed roles
export function useCanAccess(allowedRoles: string[]) {
  const { user } = useAuth();
  return user ? allowedRoles.includes(user.role || "") : false;
}
