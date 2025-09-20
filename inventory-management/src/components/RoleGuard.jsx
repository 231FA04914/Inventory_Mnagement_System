import { useAuth } from "../contexts/AuthContext.jsx";

/**
 * RoleGuard component to conditionally render content based on user permissions
 * @param {string|string[]} permission - Required permission(s) to view the content
 * @param {React.ReactNode} children - Content to render if user has permission
 * @param {React.ReactNode} fallback - Content to render if user doesn't have permission
 * @param {boolean} requireAll - If true, user must have ALL permissions (default: false)
 */
const RoleGuard = ({ 
  permission, 
  children, 
  fallback = null, 
  requireAll = false 
}) => {
  const { hasPermission } = useAuth();

  // Handle single permission
  if (typeof permission === 'string') {
    return hasPermission(permission) ? children : fallback;
  }

  // Handle multiple permissions
  if (Array.isArray(permission)) {
    const hasAccess = requireAll 
      ? permission.every(perm => hasPermission(perm))
      : permission.some(perm => hasPermission(perm));
    
    return hasAccess ? children : fallback;
  }

  // If no permission specified, render children
  return children;
};

/**
 * Hook to check permissions in functional components
 */
export const usePermissions = () => {
  const { hasPermission, isAdmin, isStaff, user } = useAuth();

  const canView = (permission) => hasPermission(permission);
  const canEdit = (permission) => hasPermission(permission);
  const canDelete = (permission) => hasPermission(permission);
  const canCreate = (permission) => hasPermission(permission);

  return {
    canView,
    canEdit,
    canDelete,
    canCreate,
    hasPermission,
    isAdmin,
    isStaff,
    user
  };
};

export default RoleGuard;
