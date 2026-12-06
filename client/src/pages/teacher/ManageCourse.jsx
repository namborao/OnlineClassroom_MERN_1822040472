import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../../api/axios';
import Loading from '../../components/Loading';
import Modal from '../../components/Modal';
import ProgressBar from '../../components/ProgressBar';
import { MaterialItem } from '../CourseDetail';
import { fmtDate, fmtDateTime } from '../../components/utils';

// ===== Tab Tài liệu: xem, đăng (PDF / video / bài đọc), xóa =====
function MaterialsTab({ courseId }) {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ title: '', type: 'pdf', videoUrl: '', content: '' });
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [msg, setMsg] = useState(null);

  const load = useCallback(() => api.get(`/courses/${courseId}/materials`).then((r) => setList(r.data.data)), [courseId]);
  useEffect(() => {
    load();
  }, [load]);

  const add = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    fd.append('order', list.length + 1);
    if (file) fd.append('file', file);
    try {
      await api.post(`/courses/${courseId}/materials`, fd);
      setMsg({ ok: true, text: 'Đã đăng tài liệu' });
      setForm({ title: '', type: form.type, videoUrl: '', content: '' });
      setFile(null);
      setFileKey((k) => k + 1);
      load();
    } catch (err) {
      setMsg({ ok: false, text: errMsg(err) });
    }
  };

  const remove = async (m) => {
    if (!window.confirm(`Xóa tài liệu "${m.title}"?`)) return;
    await api.delete(`/materials/${m._id}`);
    load();
  };

  const types = [
    ['pdf', 'File PDF', 'file-earmark-pdf'],
    ['video', 'Link video', 'play-btn'],
    ['reading', 'Bài đọc', 'book'],
  ];

  return (
    <div className="row g-3">
      <div className="col-lg-7">
        <div className="card">
          <div className="card-header bg-white fw-semibold">Tài liệu đã đăng ({list.length})</div>
          <div className="list-group list-group-flush">
            {list.length === 0 && <div className="list-group-item text-muted">Chưa có tài liệu</div>}
            {list.map((m) => (
              <div key={m._id} className="d-flex align-items-start">
                <div className="flex-grow-1">
                  <MaterialItem m={m} />
                </div>
                <button className="btn btn-sm btn-link text-danger mt-3" onClick={() => remove(m)} title="Xóa">
                  <i className="bi bi-trash" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="col-lg-5">
        <div className="card">
          <div className="card-header bg-white fw-semibold">
            <i className="bi bi-cloud-upload me-1" />Đăng tài liệu mới
          </div>
          <div className="card-body">
            {msg && <div className={`alert py-2 small alert-${msg.ok ? 'success' : 'danger'}`}>{msg.text}</div>}
            <form onSubmit={add}>
              <div className="mb-2">
                <label className="form-label small">Tiêu đề</label>
                <input className="form-control" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="mb-2">
                <label className="form-label small">Loại tài liệu</label>
                <div className="btn-group w-100">
                  {types.map(([v, l, i]) => (
                    <button
                      type="button"
                      key={v}
                      className={`btn btn-sm ${form.type === v ? 'btn-primary' : 'btn-outline-primary'}`}
                      onClick={() => setForm({ ...form, type: v })}
                    >
                      <i className={`bi bi-${i} me-1`} />
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              {form.type === 'pdf' && (
                <div className="mb-2">
                  <label className="form-label small">File tài liệu</label>
                  <input key={fileKey} type="file" className="form-control" accept=".pdf,.doc,.docx,.ppt,.pptx,.zip" onChange={(e) => setFile(e.target.files[0])} />
                </div>
              )}
              {form.type === 'video' && (
                <div className="mb-2">
                  <label className="form-label small">Link video (YouTube...)</label>
                  <input type="url" className="form-control" value={form.videoUrl} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })} />
                </div>
              )}
              {form.type === 'reading' && (
                <div className="mb-2">
                  <label className="form-label small">Nội dung bài đọc</label>
                  <textarea className="form-control" rows={6} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
                </div>
              )}
              <button className="btn btn-primary w-100 mt-2">
                <i className="bi bi-upload me-1" />Đăng tài liệu
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

// ===== Cửa sổ chấm bài =====
function GradePanel({ assignment, onClose }) {
  const [subs, setSubs] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [msg, setMsg] = useState(null);

  const load = useCallback(
    () =>
      api.get(`/assignments/${assignment._id}/submissions`).then((r) => {
        setSubs(r.data.data);
        setDrafts(Object.fromEntries(r.data.data.map((s) => [s._id, { score: s.score ?? '', feedback: s.feedback }])));
      }),
    [assignment._id]
  );
  useEffect(() => {
    load();
  }, [load]);

  const setDraft = (id, k, v) => setDrafts({ ...drafts, [id]: { ...drafts[id], [k]: v } });

  const grade = async (id) => {
    try {
      await api.patch(`/submissions/${id}/grade`, drafts[id]);
      setMsg({ ok: true, text: 'Đã lưu điểm' });
      load();
    } catch (e) {
      setMsg({ ok: false, text: errMsg(e) });
    }
  };

  return (
    <Modal title={`Chấm bài: ${assignment.title}`} onClose={onClose}>
      {msg && <div className={`alert py-2 small alert-${msg.ok ? 'success' : 'danger'}`}>{msg.text}</div>}
      {!subs ? (
        <Loading />
      ) : subs.length === 0 ? (
        <p className="text-muted">Chưa có sinh viên nộp bài.</p>
      ) : (
        subs.map((s) => (
          <div key={s._id} className="border rounded p-3 mb-3">
            <div className="d-flex justify-content-between">
              <b>{s.student.name}</b>
              {s.score !== null ? (
                <span className="badge text-bg-success">
                  {s.score}/{assignment.maxScore}
                </span>
              ) : (
                <span className="badge text-bg-warning">Chưa chấm</span>
              )}
            </div>
            <small className="text-muted">
              {s.student.email} · nộp {fmtDateTime(s.updatedAt)}
            </small>
            {s.text && <div className="small mt-2 p-2 bg-light rounded">{s.text}</div>}
            {s.fileUrl && (
              <div className="small mt-1">
                <i className="bi bi-paperclip" />{' '}
                <a href={s.fileUrl} target="_blank" rel="noreferrer">{s.fileName || 'File đính kèm'}</a>
              </div>
            )}
            <div className="d-flex gap-2 mt-2">
              <input
                type="number"
                step="0.25"
                min="0"
                max={assignment.maxScore}
                className="form-control form-control-sm"
                style={{ width: 90 }}
                placeholder="Điểm"
                value={drafts[s._id]?.score}
                onChange={(e) => setDraft(s._id, 'score', e.target.value)}
              />
              <input
                className="form-control form-control-sm"
                placeholder="Nhận xét"
                value={drafts[s._id]?.feedback}
                onChange={(e) => setDraft(s._id, 'feedback', e.target.value)}
              />
              <button className="btn btn-sm btn-success text-nowrap" onClick={() => grade(s._id)}>
                <i className="bi bi-check2 me-1" />Lưu
              </button>
            </div>
          </div>
        ))
      )}
    </Modal>
  );
}

// ===== Tab Bài tập =====
function AssignmentsTab({ courseId }) {
  const empty = { title: '', description: '', dueDate: '', maxScore: 10 };
  const [list, setList] = useState([]);
  const [form, setForm] = useState(empty);
  const [msg, setMsg] = useState(null);
  const [grading, setGrading] = useState(null);

  const load = useCallback(() => api.get(`/courses/${courseId}/assignments`).then((r) => setList(r.data.data)), [courseId]);
  useEffect(() => {
    load();
  }, [load]);

  const add = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/courses/${courseId}/assignments`, form);
      setMsg({ ok: true, text: 'Đã tạo bài tập' });
      setForm(empty);
      load();
    } catch (err) {
      setMsg({ ok: false, text: errMsg(err) });
    }
  };

  const remove = async (a) => {
    if (!window.confirm(`Xóa bài tập "${a.title}" và các bài nộp?`)) return;
    await api.delete(`/assignments/${a._id}`);
    load();
  };

  return (
    <div className="row g-3">
      <div className="col-lg-7">
        {list.length === 0 && <div className="card card-body text-muted">Chưa có bài tập</div>}
        {list.map((a) => (
          <div className="card mb-3" key={a._id}>
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <h6 className="fw-semibold">
                  <i className="bi bi-clipboard-check text-primary me-2" />
                  {a.title}
                </h6>
                <button className="btn btn-sm btn-link text-danger p-0" onClick={() => remove(a)} title="Xóa">
                  <i className="bi bi-trash" />
                </button>
              </div>
              <p className="small text-muted mb-2">{a.description}</p>
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                <small className="text-secondary">
                  Hạn: {fmtDate(a.dueDate)} · Thang {a.maxScore} · Đã nộp <b>{a.submissionCount}</b> · Đã chấm <b>{a.gradedCount}</b>
                </small>
                <button className="btn btn-sm btn-primary" onClick={() => setGrading(a)}>
                  <i className="bi bi-pencil-square me-1" />Chấm bài
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="col-lg-5">
        <div className="card">
          <div className="card-header bg-white fw-semibold">
            <i className="bi bi-plus-square me-1" />Tạo bài tập
          </div>
          <div className="card-body">
            {msg && <div className={`alert py-2 small alert-${msg.ok ? 'success' : 'danger'}`}>{msg.text}</div>}
            <form onSubmit={add}>
              <input className="form-control mb-2" placeholder="Tiêu đề bài tập" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <textarea className="form-control mb-2" rows={4} placeholder="Mô tả yêu cầu" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <div className="row g-2 mb-2">
                <div className="col-7">
                  <label className="form-label small mb-0">Hạn nộp</label>
                  <input type="date" className="form-control" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
                </div>
                <div className="col-5">
                  <label className="form-label small mb-0">Thang điểm</label>
                  <input type="number" min="1" className="form-control" value={form.maxScore} onChange={(e) => setForm({ ...form, maxScore: e.target.value })} />
                </div>
              </div>
              <button className="btn btn-primary w-100">Tạo bài tập</button>
            </form>
          </div>
        </div>
      </div>
      {grading && (
        <GradePanel
          assignment={grading}
          onClose={() => {
            setGrading(null);
            load();
          }}
        />
      )}
    </div>
  );
}

// ===== Tab Sinh viên đã ghi danh =====
function StudentsTab({ courseId }) {
  const [list, setList] = useState(null);
  useEffect(() => {
    api.get(`/courses/${courseId}/students`).then((r) => setList(r.data.data));
  }, [courseId]);
  if (!list) return <Loading />;
  return (
    <div className="card">
      <div className="table-responsive">
        <table className="table align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th>#</th>
              <th>Sinh viên</th>
              <th>Email</th>
              <th>Ngày ghi danh</th>
              <th style={{ width: 220 }}>Tiến độ</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center text-muted py-4">Chưa có sinh viên ghi danh</td>
              </tr>
            )}
            {list.map((e, i) => (
              <tr key={e._id}>
                <td>{i + 1}</td>
                <td className="fw-semibold">{e.student?.name}</td>
                <td>{e.student?.email}</td>
                <td>{fmtDate(e.createdAt)}</td>
                <td>
                  <div className="d-flex align-items-center gap-2">
                    <div className="flex-grow-1">
                      <ProgressBar value={e.progress} />
                    </div>
                    <small>{e.progress}%</small>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function ManageCourse() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [tab, setTab] = useState('materials');
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/courses/${id}`)
      .then((r) => setCourse(r.data.data))
      .catch((e) => setError(errMsg(e)));
  }, [id]);

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!course) return <Loading />;

  const tabs = [
    ['materials', 'journal-text', 'Tài liệu'],
    ['assignments', 'clipboard-check', 'Bài tập & chấm điểm'],
    ['students', 'people', 'Sinh viên'],
  ];

  return (
    <>
      <nav className="small mb-2">
        <Link to="/teacher/courses">Lớp học của tôi</Link> / <span className="text-muted">{course.title}</span>
      </nav>
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <div>
          <h4 className="mb-0">{course.title}</h4>
          <small className="text-muted">
            {course.category?.name} · {course.studentCount} sinh viên · {course.status === 'open' ? 'Đang mở' : 'Đã đóng'}
          </small>
        </div>
        <Link className="btn btn-outline-secondary btn-sm" to={`/courses/${id}`}>
          <i className="bi bi-eye me-1" />Xem trang khóa học
        </Link>
      </div>
      <ul className="nav nav-pills mb-3">
        {tabs.map(([k, icon, label]) => (
          <li className="nav-item" key={k}>
            <button className={`nav-link ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>
              <i className={`bi bi-${icon} me-1`} />
              {label}
            </button>
          </li>
        ))}
      </ul>
      {tab === 'materials' && <MaterialsTab courseId={id} />}
      {tab === 'assignments' && <AssignmentsTab courseId={id} />}
      {tab === 'students' && <StudentsTab courseId={id} />}
    </>
  );
}
