import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api/axios';
import { fetchCategories } from '../../store/courseSlice';
import Modal from '../../components/Modal';
import Loading from '../../components/Loading';
import CourseForm from './CourseForm';
import { fmtDate } from '../../components/utils';

export default function TeacherCourses() {
  const dispatch = useDispatch();
  const [courses, setCourses] = useState(null);
  const [editing, setEditing] = useState(null); // null | {} (tạo mới) | course (sửa)
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => api.get('/courses/mine').then((r) => setCourses(r.data.data)), []);

  useEffect(() => {
    load();
    dispatch(fetchCategories());
  }, [load, dispatch]);

  const save = async (form) => {
    setBusy(true);
    try {
      if (editing._id) await api.put(`/courses/${editing._id}`, form);
      else await api.post('/courses', form);
      setMsg({ ok: true, text: editing._id ? 'Đã cập nhật khóa học' : 'Đã tạo khóa học mới' });
      setEditing(null);
      load();
    } catch (e) {
      setMsg({ ok: false, text: errMsg(e) });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (c) => {
    if (!window.confirm(`Xóa khóa "${c.title}"? Toàn bộ tài liệu, bài tập, bài nộp sẽ bị xóa.`)) return;
    await api.delete(`/courses/${c._id}`);
    setMsg({ ok: true, text: 'Đã xóa khóa học' });
    load();
  };

  if (!courses) return <Loading />;

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h4 className="mb-0">Lớp học của tôi</h4>
          <small className="text-muted">
            {courses.length} khóa học · {courses.reduce((s, c) => s + c.studentCount, 0)} lượt ghi danh
          </small>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing({})}>
          <i className="bi bi-plus-lg me-1" />Tạo khóa học
        </button>
      </div>
      {msg && <div className={`alert alert-${msg.ok ? 'success' : 'danger'} py-2`}>{msg.text}</div>}
      <div className="card">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Khóa học</th>
                <th>Danh mục</th>
                <th className="text-center">Sinh viên</th>
                <th>Trạng thái</th>
                <th>Ngày tạo</th>
                <th className="text-end">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {courses.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-muted py-4">Chưa có khóa học nào</td>
                </tr>
              )}
              {courses.map((c) => (
                <tr key={c._id}>
                  <td className="fw-semibold">
                    <Link to={`/teacher/courses/${c._id}`} className="text-decoration-none">{c.title}</Link>
                  </td>
                  <td>{c.category?.name || '—'}</td>
                  <td className="text-center">
                    <span className="badge rounded-pill text-bg-light border">{c.studentCount}</span>
                  </td>
                  <td>
                    {c.status === 'open' ? (
                      <span className="badge text-bg-success">Đang mở</span>
                    ) : (
                      <span className="badge text-bg-secondary">Đã đóng</span>
                    )}
                  </td>
                  <td className="small">{fmtDate(c.createdAt)}</td>
                  <td className="text-end text-nowrap">
                    <Link className="btn btn-sm btn-outline-primary me-1" to={`/teacher/courses/${c._id}`} title="Quản lý nội dung">
                      <i className="bi bi-kanban" />
                    </Link>
                    <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => setEditing(c)} title="Sửa">
                      <i className="bi bi-pencil" />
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
      {editing && (
        <Modal title={editing._id ? 'Sửa khóa học' : 'Tạo khóa học mới'} onClose={() => setEditing(null)}>
          <CourseForm initial={editing} busy={busy} onSubmit={save} onCancel={() => setEditing(null)} />
        </Modal>
      )}
    </>
  );
}
