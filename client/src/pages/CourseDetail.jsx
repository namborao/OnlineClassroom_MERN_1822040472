import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api, { errMsg } from '../api/axios';
import Loading from '../components/Loading';
import ProgressBar from '../components/ProgressBar';
import { courseColor } from '../components/CourseCard';
import { fmtDate, fmtDateTime, materialIcon, youtubeId } from '../components/utils';

function MaterialItem({ m, done, onToggle, canTrack }) {
  const [open, setOpen] = useState(false);
  const [icon, bg, fg, label] = materialIcon[m.type];
  const yt = m.type === 'video' && youtubeId(m.videoUrl);
  return (
    <div className="list-group-item material-item py-3">
      <div className="d-flex align-items-center gap-3">
        <div className="icon" style={{ background: bg, color: fg }}><i className={`bi bi-${icon}`} /></div>
        <div className="flex-grow-1">
          <div className="fw-semibold">{m.title}</div>
          <small className="text-muted">{label}</small>
        </div>
        {m.type === 'pdf' && (
          <a className="btn btn-sm btn-outline-danger" href={m.fileUrl} target="_blank" rel="noreferrer" download>
            <i className="bi bi-download me-1" />Tải về
          </a>
        )}
        {m.type !== 'pdf' && (
          <button className="btn btn-sm btn-outline-primary" onClick={() => setOpen(!open)}>
            <i className={`bi bi-${open ? 'chevron-up' : 'eye'} me-1`} />{open ? 'Thu gọn' : 'Xem'}
          </button>
        )}
        {canTrack && (
          <button className={`btn btn-sm ${done ? 'btn-success' : 'btn-outline-secondary'}`} onClick={() => onToggle(m._id)} title="Đánh dấu đã học">
            <i className={`bi bi-${done ? 'check-circle-fill' : 'circle'} me-1`} />{done ? 'Đã học' : 'Chưa học'}
          </button>
        )}
      </div>
      {open && m.type === 'reading' && <div className="reading p-3 mt-3 rounded">{m.content}</div>}
      {open && m.type === 'video' && (
        <div className="mt-3">
          {yt ? (
            <div className="ratio ratio-16x9 rounded overflow-hidden">
              <iframe src={`https://www.youtube.com/embed/${yt}`} title={m.title} allowFullScreen />
            </div>
          ) : (
            <a href={m.videoUrl} target="_blank" rel="noreferrer">{m.videoUrl}</a>
          )}
        </div>
      )}
    </div>
  );
}

function SubmitForm({ assignment, onDone }) {
  const [text, setText] = useState(assignment.mySubmission?.text || '');
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('text', text);
    if (file) fd.append('file', file);
    setBusy(true);
    try {
      const { data } = await api.post(`/assignments/${assignment._id}/submissions`, fd);
      setMsg({ ok: true, text: data.message });
      onDone();
    } catch (err) {
      setMsg({ ok: false, text: errMsg(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-3 border-top pt-3">
      {msg && <div className={`alert py-2 small alert-${msg.ok ? 'success' : 'danger'}`}>{msg.text}</div>}
      <textarea className="form-control mb-2" rows={3} placeholder="Nhập bài làm / link GitHub..." value={text} onChange={(e) => setText(e.target.value)} />
      <div className="d-flex gap-2">
        <input type="file" className="form-control form-control-sm" onChange={(e) => setFile(e.target.files[0])} />
        <button className="btn btn-sm btn-primary text-nowrap" disabled={busy}>
          <i className="bi bi-send me-1" />{assignment.mySubmission ? 'Nộp lại' : 'Nộp bài'}
        </button>
      </div>
      <small className="text-muted">Hỗ trợ PDF, Word, PowerPoint, ZIP, RAR, TXT, ảnh — tối đa 20MB</small>
    </form>
  );
}

function AssignmentItem({ a, onReload }) {
  const sub = a.mySubmission;
  const overdue = a.dueDate && new Date(a.dueDate) < new Date();
  return (
    <div className="card mb-3">
      <div className="card-body">
        <div className="d-flex justify-content-between flex-wrap gap-2">
          <h6 className="fw-semibold mb-1"><i className="bi bi-clipboard-check text-primary me-2" />{a.title}</h6>
          {sub ? (
            sub.score !== null ? (
              <span className="badge text-bg-success fs-6">{sub.score}/{a.maxScore} điểm</span>
            ) : (
              <span className="badge text-bg-warning">Đã nộp – chờ chấm</span>
            )
          ) : (
            <span className={`badge text-bg-${overdue ? 'danger' : 'secondary'}`}>{overdue ? 'Quá hạn' : 'Chưa nộp'}</span>
          )}
        </div>
        <p className="small text-muted mb-1">{a.description}</p>
        <small className="text-secondary">
          <i className="bi bi-calendar-event me-1" />Hạn nộp: {fmtDate(a.dueDate)} · Thang điểm {a.maxScore}
        </small>
        {sub && (
          <div className="alert alert-light border small mt-2 mb-0">
            <div><b>Bài nộp lúc:</b> {fmtDateTime(sub.updatedAt)}</div>
            {sub.text && <div><b>Nội dung:</b> {sub.text}</div>}
            {sub.fileUrl && <div><b>File:</b> <a href={sub.fileUrl} target="_blank" rel="noreferrer">{sub.fileName || 'Tải file'}</a></div>}
            {sub.feedback && <div className="text-success"><b>Nhận xét của GV:</b> {sub.feedback}</div>}
          </div>
        )}
        {(!sub || sub.score === null) && <SubmitForm assignment={a} onDone={onReload} />}
      </div>
    </div>
  );
}

export default function CourseDetail() {
  const { id } = useParams();
  const user = useSelector((s) => s.auth.user);
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [tab, setTab] = useState('materials');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const isOwner = user && course && (user.role === 'admin' || course.teacher?._id === user._id);
  const isStudent = user?.role === 'student';

  const loadContent = useCallback(async () => {
    const [m, a] = await Promise.all([api.get(`/courses/${id}/materials`), api.get(`/courses/${id}/assignments`)]);
    setMaterials(m.data.data);
    setAssignments(a.data.data);
  }, [id]);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/courses/${id}`);
      setCourse(data.data);
      if (user?.role === 'student') {
        const e = await api.get(`/courses/${id}/enrollment`);
        setEnrollment(e.data.data);
        if (e.data.data) await loadContent();
      }
    } catch (err) {
      setError(errMsg(err));
    }
  }, [id, user, loadContent]);

  useEffect(() => {
    load();
  }, [load]);

  const enroll = async () => {
    if (!user) return navigate('/login', { state: { from: `/courses/${id}` } });
    try {
      const { data } = await api.post(`/courses/${id}/enroll`);
      setMsg(data.message);
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const unenroll = async () => {
    if (!window.confirm('Hủy ghi danh khóa học này?')) return;
    await api.delete(`/courses/${id}/enroll`);
    setEnrollment(null);
    setMsg('Đã hủy ghi danh');
  };

  const toggle = async (materialId) => {
    const { data } = await api.post(`/courses/${id}/progress`, { materialId });
    setEnrollment(data.data);
  };

  if (error && !course) return <div className="alert alert-danger">{error}</div>;
  if (!course) return <Loading />;

  const { color, icon } = courseColor(course._id);
  const done = enrollment?.completedMaterials?.map(String) || [];
  const progress = materials.length ? Math.round((done.length / materials.length) * 100) : 0;

  return (
    <>
      <nav className="small mb-3"><Link to="/">Lớp học</Link> / <span className="text-muted">{course.title}</span></nav>
      <div className="card mb-4 overflow-hidden">
        <div className="row g-0">
          <div className="col-md-3 d-flex align-items-center justify-content-center text-white" style={{ background: `linear-gradient(135deg, ${color}, ${color}aa)`, minHeight: 160 }}>
            <i className={`bi bi-${icon}`} style={{ fontSize: '4rem' }} />
          </div>
          <div className="col-md-9 p-4">
            {course.category && <span className="badge text-bg-light border mb-2">{course.category.name}</span>}
            {course.status === 'closed' && <span className="badge text-bg-secondary ms-2 mb-2">Đã đóng</span>}
            <h3 className="fw-bold">{course.title}</h3>
            <p className="text-muted">{course.description}</p>
            <div className="d-flex flex-wrap gap-3 small text-secondary mb-3">
              <span><i className="bi bi-person-video3 me-1" />{course.teacher?.name}</span>
              <span><i className="bi bi-people me-1" />{course.studentCount} sinh viên</span>
              <span><i className="bi bi-files me-1" />{course.materialCount} tài liệu</span>
              <span><i className="bi bi-clipboard-check me-1" />{course.assignmentCount} bài tập</span>
            </div>
            {msg && <div className="alert alert-success py-2 small">{msg}</div>}
            {error && <div className="alert alert-danger py-2 small">{error}</div>}
            {isOwner && (
              <Link className="btn btn-primary" to={`/teacher/courses/${course._id}`}><i className="bi bi-gear me-1" />Quản lý khóa học</Link>
            )}
            {(!user || isStudent) && !enrollment && course.status === 'open' && (
              <button className="btn btn-primary btn-lg" onClick={enroll}><i className="bi bi-plus-circle me-2" />Ghi danh ngay</button>
            )}
            {enrollment && (
              <div className="d-flex align-items-center gap-3">
                <div className="flex-grow-1" style={{ maxWidth: 360 }}>
                  <div className="small mb-1">Tiến độ học: <b>{progress}%</b> ({done.length}/{materials.length} bài)</div>
                  <ProgressBar value={progress} height={10} />
                </div>
                <button className="btn btn-sm btn-outline-danger" onClick={unenroll}>Hủy ghi danh</button>
              </div>
            )}
            {user && !isStudent && !isOwner && <div className="text-muted small">Chỉ tài khoản Sinh viên mới ghi danh được.</div>}
          </div>
        </div>
      </div>

      {enrollment && (
        <>
          <ul className="nav nav-pills mb-3">
            <li className="nav-item">
              <button className={`nav-link ${tab === 'materials' ? 'active' : ''}`} onClick={() => setTab('materials')}>
                <i className="bi bi-journal-text me-1" />Nội dung bài học ({materials.length})
              </button>
            </li>
            <li className="nav-item">
              <button className={`nav-link ${tab === 'assignments' ? 'active' : ''}`} onClick={() => setTab('assignments')}>
                <i className="bi bi-clipboard-check me-1" />Bài tập ({assignments.length})
              </button>
            </li>
          </ul>
          {tab === 'materials' ? (
            <div className="card">
              <div className="list-group list-group-flush">
                {materials.length === 0 && <div className="list-group-item text-muted">Giảng viên chưa đăng tài liệu.</div>}
                {materials.map((m) => (
                  <MaterialItem key={m._id} m={m} canTrack done={done.includes(String(m._id))} onToggle={toggle} />
                ))}
              </div>
            </div>
          ) : (
            <>
              {assignments.length === 0 && <div className="text-muted">Chưa có bài tập.</div>}
              {assignments.map((a) => <AssignmentItem key={a._id} a={a} onReload={loadContent} />)}
            </>
          )}
        </>
      )}
    </>
  );
}
export { MaterialItem };
