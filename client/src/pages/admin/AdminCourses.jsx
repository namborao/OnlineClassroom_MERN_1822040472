import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api/axios';
import { fmtDate } from '../../components/utils';

export default function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [msg, setMsg] = useState(null);

  const load = useCallback(() => api.get('/courses/all').then((r) => setCourses(r.data.data)), []);
  useEffect(() => {
    load();
  }, [load]);

  const toggleStatus = async (c) => {
    try {
      await api.put(`/courses/${c._id}`, { status: c.status === 'open' ? 'closed' : 'open' });
      setMsg({ ok: true, text: `Đã ${c.status === 'open' ? 'đóng' : 'mở'} khóa "${c.title}"` });
      load();
    } catch (e) {
      setMsg({ ok: false, text: errMsg(e) });
    }
  };

  const remove = async (c) => {
    if (!window.confirm(`Xóa khóa "${c.title}"?`)) return;
    await api.delete(`/courses/${c._id}`);
    setMsg({ ok: true, text: 'Đã xóa khóa học' });
    load();
  };

  return (
    <>
      <h4 className="mb-3">
        Toàn bộ khóa học trên hệ thống <span className="text-muted fs-6">({courses.length})</span>
      </h4>
      {msg && <div className={`alert py-2 alert-${msg.ok ? 'success' : 'danger'}`}>{msg.text}</div>}
      <div className="card">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Khóa học</th>
                <th>Giảng viên</th>
                <th>Danh mục</th>
                <th className="text-center">SV</th>
                <th>Ngày tạo</th>
                <th>Trạng thái</th>
                <th className="text-end">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c._id}>
                  <td className="fw-semibold">
                    <Link to={`/courses/${c._id}`} className="text-decoration-none">{c.title}</Link>
                  </td>
                  <td>{c.teacher?.name}</td>
                  <td>{c.category?.name || '—'}</td>
                  <td className="text-center">{c.studentCount}</td>
                  <td className="small">{fmtDate(c.createdAt)}</td>
                  <td>
                    {c.status === 'open' ? (
                      <span className="badge text-bg-success">Đang mở</span>
                    ) : (
                      <span className="badge text-bg-secondary">Đã đóng</span>
                    )}
                  </td>
                  <td className="text-end text-nowrap">
                    <button className="btn btn-sm btn-outline-warning me-1" onClick={() => toggleStatus(c)} title="Đóng / mở ghi danh">
                      <i className={`bi bi-${c.status === 'open' ? 'pause-circle' : 'play-circle'}`} />
                    </button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => remove(c)} title="Xóa">
                      <i className="bi bi-trash" />
                    </button>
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
