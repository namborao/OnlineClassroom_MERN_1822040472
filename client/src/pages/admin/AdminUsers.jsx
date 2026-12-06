import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import api, { errMsg } from '../../api/axios';
import RoleBadge from '../../components/RoleBadge';
import { fmtDate } from '../../components/utils';

export default function AdminUsers() {
  const me = useSelector((s) => s.auth.user);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [msg, setMsg] = useState(null);

  const load = useCallback(() => api.get('/users', { params: { search, role } }).then((r) => setUsers(r.data.data)), [search, role]);
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const toggleLock = async (u) => {
    try {
      const { data } = await api.patch(`/users/${u._id}/lock`, { isLocked: !u.isLocked });
      setMsg({ ok: true, text: `${data.message}: ${u.email}` });
      load();
    } catch (e) {
      setMsg({ ok: false, text: errMsg(e) });
    }
  };

  const changeRole = async (u, newRole) => {
    try {
      await api.patch(`/users/${u._id}/role`, { role: newRole });
      setMsg({ ok: true, text: `Đã đổi vai trò ${u.email}` });
      load();
    } catch (e) {
      setMsg({ ok: false, text: errMsg(e) });
    }
  };

  const count = (r) => users.filter((u) => u.role === r).length;
  const stats = [
    ['people', 'Tổng người dùng', users.length],
    ['person-video3', 'Giảng viên', count('teacher')],
    ['person', 'Sinh viên', count('student')],
    ['lock', 'Bị khóa', users.filter((u) => u.isLocked).length],
  ];

  return (
    <>
      <h4 className="mb-3">Quản lý người dùng</h4>
      <div className="row g-3 mb-3">
        {stats.map(([i, l, v]) => (
          <div className="col-6 col-md-3" key={l}>
            <div className="card stat p-3">
              <small className="text-muted">
                <i className={`bi bi-${i} me-1`} />
                {l}
              </small>
              <div className="fs-4 fw-bold">{v}</div>
            </div>
          </div>
        ))}
      </div>
      {msg && <div className={`alert py-2 alert-${msg.ok ? 'success' : 'danger'}`}>{msg.text}</div>}
      <div className="card">
        <div className="card-body d-flex gap-2 flex-wrap">
          <input className="form-control" style={{ maxWidth: 300 }} placeholder="Tìm theo tên hoặc email..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="form-select" style={{ maxWidth: 200 }} value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="">Tất cả vai trò</option>
            <option value="admin">Admin</option>
            <option value="teacher">Giảng viên</option>
            <option value="student">Sinh viên</option>
          </select>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Họ tên</th>
                <th>Email</th>
                <th>Vai trò</th>
                <th>Ngày tạo</th>
                <th>Trạng thái</th>
                <th className="text-end">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className={u.isLocked ? 'table-danger' : ''}>
                  <td className="fw-semibold">{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    {u._id === me._id ? (
                      <RoleBadge role={u.role} />
                    ) : (
                      <select className="form-select form-select-sm" style={{ width: 130 }} value={u.role} onChange={(e) => changeRole(u, e.target.value)}>
                        <option value="admin">Admin</option>
                        <option value="teacher">Giảng viên</option>
                        <option value="student">Sinh viên</option>
                      </select>
                    )}
                  </td>
                  <td className="small">{fmtDate(u.createdAt)}</td>
                  <td>
                    {u.isLocked ? (
                      <span className="badge text-bg-danger"><i className="bi bi-lock me-1" />Đã khóa</span>
                    ) : (
                      <span className="badge text-bg-success">Hoạt động</span>
                    )}
                  </td>
                  <td className="text-end">
                    {u._id !== me._id && (
                      <button className={`btn btn-sm ${u.isLocked ? 'btn-success' : 'btn-outline-danger'}`} onClick={() => toggleLock(u)}>
                        <i className={`bi bi-${u.isLocked ? 'unlock' : 'lock'} me-1`} />
                        {u.isLocked ? 'Mở khóa' : 'Khóa'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
