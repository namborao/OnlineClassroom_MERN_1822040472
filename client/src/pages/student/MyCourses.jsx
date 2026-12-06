import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchMyEnrollments } from '../../store/courseSlice';
import CourseCard from '../../components/CourseCard';
import ProgressBar from '../../components/ProgressBar';

export default function MyCourses() {
  const dispatch = useDispatch();
  const list = useSelector((s) => s.courses.myEnrollments);
  const user = useSelector((s) => s.auth.user);

  useEffect(() => {
    dispatch(fetchMyEnrollments());
  }, [dispatch]);

  const avg = list.length ? Math.round(list.reduce((s, e) => s + e.progress, 0) / list.length) : 0;
  const completed = list.filter((e) => e.progress === 100).length;

  return (
    <>
      <h4 className="mb-1">Xin chào, {user.name} 👋</h4>
      <p className="text-muted">Theo dõi tiến trình học tập của bạn</p>
      <div className="row g-3 mb-4">
        {[
          ['journal-bookmark', 'Khóa đã ghi danh', list.length],
          ['graph-up-arrow', 'Tiến độ trung bình', `${avg}%`],
          ['trophy', 'Khóa đã hoàn thành', completed],
        ].map(([icon, label, val]) => (
          <div className="col-md-4" key={label}>
            <div className="card stat p-3 d-flex flex-row align-items-center gap-3">
              <i className={`bi bi-${icon} fs-2 text-primary`} />
              <div>
                <div className="text-muted small">{label}</div>
                <div className="fs-4 fw-bold">{val}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {list.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <i className="bi bi-journal-x fs-1 d-block" />
          Bạn chưa ghi danh khóa học nào. <Link to="/">Khám phá lớp học</Link>
        </div>
      ) : (
        <div className="row g-3">
          {list.map((e) => (
            <div className="col-12 col-sm-6 col-lg-4" key={e._id}>
              <CourseCard
                course={e.course}
                footer={
                  <>
                    <div className="d-flex justify-content-between small mb-1">
                      <span>Tiến độ</span>
                      <b>
                        {e.progress}% ({e.completedMaterials.length}/{e.totalMaterials})
                      </b>
                    </div>
                    <ProgressBar value={e.progress} />
                  </>
                }
              />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
