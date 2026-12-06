import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import Loading from '../../components/Loading';
import { fmtDateTime } from '../../components/utils';

export default function MyGrades() {
  const [subs, setSubs] = useState(null);

  useEffect(() => {
    api.get('/submissions/my').then((r) => setSubs(r.data.data));
  }, []);

  if (!subs) return <Loading />;
  const graded = subs.filter((s) => s.score !== null);
  const avg = graded.length
    ? (graded.reduce((t, s) => t + (s.score / s.assignment.maxScore) * 10, 0) / graded.length).toFixed(2)
    : '—';

  return (
    <>
      <div className="d-flex justify-content-between align-items-end mb-3">
        <div>
          <h4 className="mb-1">Bài tập & điểm số</h4>
          <p className="text-muted mb-0">
            Đã nộp {subs.length} bài · Đã chấm {graded.length} bài
          </p>
        </div>
        <div className="card px-4 py-2 text-center">
          <small className="text-muted">Điểm TB (hệ 10)</small>
          <div className="fs-3 fw-bold text-primary">{avg}</div>
        </div>
      </div>
      <div className="card">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Khóa học</th>
                <th>Bài tập</th>
                <th>Nộp lúc</th>
                <th>Điểm</th>
                <th>Nhận xét</th>
              </tr>
            </thead>
            <tbody>
              {subs.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center text-muted py-4">Chưa nộp bài nào</td>
                </tr>
              )}
              {subs.map((s) => (
                <tr key={s._id}>
                  <td>
                    <Link to={`/courses/${s.assignment.course?._id}`}>{s.assignment.course?.title}</Link>
                  </td>
                  <td>{s.assignment.title}</td>
                  <td className="small">{fmtDateTime(s.updatedAt)}</td>
                  <td>
                    {s.score !== null ? (
                      <span className="badge text-bg-success fs-6">
                        {s.score}/{s.assignment.maxScore}
                      </span>
                    ) : (
                      <span className="badge text-bg-warning">Chờ chấm</span>
                    )}
                  </td>
                  <td className="small text-muted">{s.feedback || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
