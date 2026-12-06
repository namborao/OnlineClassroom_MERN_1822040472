import { useState } from 'react';
import { useSelector } from 'react-redux';

export default function CourseForm({ initial, onSubmit, onCancel, busy }) {
  const categories = useSelector((s) => s.courses.categories);
  const [form, setForm] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    category: initial?.category?._id || initial?.category || '',
    status: initial?.status || 'open',
  });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(form);
      }}
    >
      <div className="mb-3">
        <label className="form-label">Tên khóa học *</label>
        <input className="form-control" required value={form.title} onChange={set('title')} />
      </div>
      <div className="mb-3">
        <label className="form-label">Mô tả</label>
        <textarea className="form-control" rows={4} value={form.description} onChange={set('description')} />
      </div>
      <div className="row">
        <div className="col-sm-7 mb-3">
          <label className="form-label">Danh mục</label>
          <select className="form-select" value={form.category} onChange={set('category')}>
            <option value="">— Chọn danh mục —</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="col-sm-5 mb-3">
          <label className="form-label">Trạng thái</label>
          <select className="form-select" value={form.status} onChange={set('status')}>
            <option value="open">Đang mở</option>
            <option value="closed">Đã đóng</option>
          </select>
        </div>
      </div>
      <div className="d-flex justify-content-end gap-2">
        <button type="button" className="btn btn-light" onClick={onCancel}>Hủy</button>
        <button className="btn btn-primary" disabled={busy}>Lưu</button>
      </div>
    </form>
  );
}
