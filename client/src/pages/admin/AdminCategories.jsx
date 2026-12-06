import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import api, { errMsg } from '../../api/axios';
import { fetchCategories } from '../../store/courseSlice';

export default function AdminCategories() {
  const dispatch = useDispatch();
  const categories = useSelector((s) => s.courses.categories);
  const [form, setForm] = useState({ name: '', description: '' });
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  const reset = () => {
    setEditId(null);
    setForm({ name: '', description: '' });
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editId) await api.put(`/categories/${editId}`, form);
      else await api.post('/categories', form);
      setMsg({ ok: true, text: editId ? 'Đã cập nhật danh mục' : 'Đã thêm danh mục' });
      reset();
      dispatch(fetchCategories());
    } catch (err) {
      setMsg({ ok: false, text: errMsg(err) });
    }
  };

  const remove = async (c) => {
    if (!window.confirm(`Xóa danh mục "${c.name}"?`)) return;
    try {
      await api.delete(`/categories/${c._id}`);
      setMsg({ ok: true, text: 'Đã xóa danh mục' });
      dispatch(fetchCategories());
    } catch (err) {
      setMsg({ ok: false, text: errMsg(err) });
    }
  };

  return (
    <>
      <h4 className="mb-3">Danh mục khóa học</h4>
      {msg && <div className={`alert py-2 alert-${msg.ok ? 'success' : 'danger'}`}>{msg.text}</div>}
      <div className="row g-3">
        <div className="col-lg-8">
          <div className="card">
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Tên danh mục</th>
                    <th>Mô tả</th>
                    <th className="text-center">Số khóa</th>
                    <th className="text-end">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((c) => (
                    <tr key={c._id}>
                      <td className="fw-semibold"><i className="bi bi-tag text-primary me-1" />{c.name}</td>
                      <td className="small text-muted">{c.description}</td>
                      <td className="text-center"><span className="badge rounded-pill text-bg-light border">{c.courseCount}</span></td>
                      <td className="text-end text-nowrap">
                        <button
                          className="btn btn-sm btn-outline-secondary me-1"
                          onClick={() => {
                            setEditId(c._id);
                            setForm({ name: c.name, description: c.description });
                          }}
                        >
                          <i className="bi bi-pencil" />
                        </button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => remove(c)}>
                          <i className="bi bi-trash" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="card">
            <div className="card-header bg-white fw-semibold">{editId ? 'Sửa danh mục' : 'Thêm danh mục'}</div>
            <div className="card-body">
              <form onSubmit={save}>
                <input className="form-control mb-2" placeholder="Tên danh mục" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <textarea className="form-control mb-2" rows={3} placeholder="Mô tả" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                <div className="d-flex gap-2">
                  {editId && <button type="button" className="btn btn-light" onClick={reset}>Hủy</button>}
                  <button className="btn btn-primary flex-grow-1">{editId ? 'Cập nhật' : 'Thêm mới'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
