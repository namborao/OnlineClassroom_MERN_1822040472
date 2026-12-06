import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useState } from 'react';
import { logout } from '../store/authSlice';
import RoleBadge from './RoleBadge';

const links = {
  student: [
    { to: '/my-courses', icon: 'journal-bookmark', label: 'Khóa học của tôi' },
    { to: '/my-grades', icon: 'award', label: 'Điểm số' },
  ],
  teacher: [{ to: '/teacher/courses', icon: 'easel', label: 'Quản lý lớp học' }],
  admin: [
    { to: '/admin/users', icon: 'people', label: 'Người dùng' },
    { to: '/admin/categories', icon: 'tags', label: 'Danh mục' },
    { to: '/admin/courses', icon: 'collection', label: 'Khóa học' },
  ],
};

export default function AppNavbar() {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const onLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top shadow-sm">
      <div className="container">
        <Link className="navbar-brand" to="/">
          <i className="bi bi-mortarboard-fill text-warning me-2" />EduClass
        </Link>
        <button className="navbar-toggler" type="button" onClick={() => setOpen(!open)}>
          <span className="navbar-toggler-icon" />
        </button>
        <div className={`collapse navbar-collapse ${open ? 'show' : ''}`}>
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <NavLink className="nav-link" to="/" end onClick={() => setOpen(false)}>
                <i className="bi bi-grid me-1" />Lớp học đang mở
              </NavLink>
            </li>
            {user &&
              links[user.role].map((l) => (
                <li className="nav-item" key={l.to}>
                  <NavLink className="nav-link" to={l.to} onClick={() => setOpen(false)}>
                    <i className={`bi bi-${l.icon} me-1`} />{l.label}
                  </NavLink>
                </li>
              ))}
          </ul>
          {user ? (
            <div className="d-flex align-items-center gap-2 text-white">
              <i className="bi bi-person-circle fs-5" />
              <span className="small">{user.name}</span>
              <RoleBadge role={user.role} />
              <button className="btn btn-sm btn-outline-light ms-2" onClick={onLogout}>
                <i className="bi bi-box-arrow-right me-1" />Đăng xuất
              </button>
            </div>
          ) : (
            <div className="d-flex gap-2">
              <Link className="btn btn-sm btn-outline-light" to="/login">Đăng nhập</Link>
              <Link className="btn btn-sm btn-warning" to="/register">Đăng ký</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
