import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { login, clearError } from '../store/authSlice';

export const homeOf = (role) => ({ admin: '/admin/users', teacher: '/teacher/courses', student: '/my-courses' }[role] || '/');

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const { loading, error, user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (user) navigate(location.state?.from || homeOf(user.role), { replace: true });
  }, [user, navigate, location.state]);

  const submit = (e) => {
    e.preventDefault();
    dispatch(login(form));
  };

  return (
    <div className="auth-wrap">
      <div className="card mx-auto p-4" style={{ maxWidth: 420, width: '100%' }}>
        <div className="text-center mb-3">
          <i className="bi bi-mortarboard-fill text-primary" style={{ fontSize: '2.6rem' }} />
          <h4 className="fw-bold mt-1">Đăng nhập</h4>
          <p className="text-muted small mb-0">Chào mừng bạn quay lại EduClass</p>
        </div>
        {error && <div className="alert alert-danger py-2 small"><i className="bi bi-exclamation-triangle me-1" />{error}</div>}
        <form onSubmit={submit}>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input type="email" className="form-control" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="mb-3">
            <label className="form-label">Mật khẩu</label>
            <input type="password" className="form-control" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <button className="btn btn-primary w-100" disabled={loading}>
            {loading && <span className="spinner-border spinner-border-sm me-2" />}Đăng nhập
          </button>
        </form>
        <p className="text-center small mt-3 mb-0">
          Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
        </p>
      </div>
    </div>
  );
}
