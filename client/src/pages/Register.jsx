import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { register, clearError } from '../store/authSlice';
import { homeOf } from './Login';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', role: 'student' });
  const [localErr, setLocalErr] = useState('');
  const { loading, error, user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (user) navigate(homeOf(user.role), { replace: true });
  }, [user, navigate]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (form.password.length < 6) return setLocalErr('Mật khẩu tối thiểu 6 ký tự');
    if (form.password !== form.confirm) return setLocalErr('Mật khẩu nhập lại không khớp');
    setLocalErr('');
    const { confirm, ...body } = form; // eslint-disable-line no-unused-vars
    dispatch(register(body));
  };

  return (
    <div className="auth-wrap">
      <div className="card mx-auto p-4" style={{ maxWidth: 460, width: '100%' }}>
        <h4 className="fw-bold text-center mb-3">Tạo tài khoản</h4>
        {(localErr || error) && <div className="alert alert-danger py-2 small">{localErr || error}</div>}
        <form onSubmit={submit}>
          <div className="mb-3">
            <label className="form-label">Họ và tên</label>
            <input className="form-control" required value={form.name} onChange={set('name')} />
          </div>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input type="email" className="form-control" required value={form.email} onChange={set('email')} />
          </div>
          <div className="row">
            <div className="col-sm-6 mb-3">
              <label className="form-label">Mật khẩu</label>
              <input type="password" className="form-control" required value={form.password} onChange={set('password')} />
            </div>
            <div className="col-sm-6 mb-3">
              <label className="form-label">Nhập lại</label>
              <input type="password" className="form-control" required value={form.confirm} onChange={set('confirm')} />
            </div>
          </div>
          <div className="mb-3">
            <label className="form-label d-block">Bạn là</label>
            {[
              ['student', 'Sinh viên', 'person'],
              ['teacher', 'Giảng viên', 'person-video3'],
            ].map(([v, label, icon]) => (
              <div className="form-check form-check-inline" key={v}>
                <input className="form-check-input" type="radio" id={v} checked={form.role === v} onChange={() => setForm({ ...form, role: v })} />
                <label className="form-check-label" htmlFor={v}><i className={`bi bi-${icon} me-1`} />{label}</label>
              </div>
            ))}
          </div>
          <button className="btn btn-primary w-100" disabled={loading}>
            {loading && <span className="spinner-border spinner-border-sm me-2" />}Đăng ký
          </button>
        </form>
        <p className="text-center small mt-3 mb-0">
          Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
        </p>
      </div>
    </div>
  );
}
