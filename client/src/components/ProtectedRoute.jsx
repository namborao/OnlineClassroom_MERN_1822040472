import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

// Chặn route theo đăng nhập và vai trò
export default function ProtectedRoute({ roles }) {
  const user = useSelector((s) => s.auth.user);
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="alert alert-danger">
        <i className="bi bi-shield-lock me-2" />Bạn không có quyền truy cập trang này.
      </div>
    );
  }
  return <Outlet />;
}
