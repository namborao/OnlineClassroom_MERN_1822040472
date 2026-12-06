import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchCourses, fetchCategories } from '../store/courseSlice';
import CourseCard from '../components/CourseCard';
import Loading from '../components/Loading';

export default function Home() {
  const dispatch = useDispatch();
  const { list, categories, loading, error } = useSelector((s) => s.courses);
  const user = useSelector((s) => s.auth.user);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  // Tìm kiếm có debounce 300ms
  useEffect(() => {
    const t = setTimeout(() => dispatch(fetchCourses({ search, category })), 300);
    return () => clearTimeout(t);
  }, [dispatch, search, category]);

  return (
    <>
      <section className="hero p-4 p-md-5 mb-4">
        <div className="row align-items-center">
          <div className="col-md-8">
            <h1 className="fw-bold mb-2">Lớp học trực tuyến EduClass</h1>
            <p className="lead mb-3 opacity-75">
              Học mọi lúc, mọi nơi — giảng viên chia sẻ tài liệu, giao bài tập; sinh viên ghi danh, học và theo dõi tiến độ của mình.
            </p>
            {!user && (
              <div className="d-flex gap-2">
                <Link to="/register" className="btn btn-warning fw-semibold">Bắt đầu miễn phí</Link>
                <Link to="/login" className="btn btn-outline-light">Đăng nhập</Link>
              </div>
            )}
          </div>
          <div className="col-md-4 d-none d-md-block text-center">
            <i className="bi bi-laptop" style={{ fontSize: '7rem', opacity: 0.85 }} />
          </div>
        </div>
      </section>

      <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
        <h4 className="mb-0 me-auto">Lớp học đang mở <span className="text-muted fs-6">({list.length})</span></h4>
        <div className="input-group" style={{ maxWidth: 300 }}>
          <span className="input-group-text bg-white"><i className="bi bi-search" /></span>
          <input className="form-control" placeholder="Tìm khóa học..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ maxWidth: 220 }} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {loading && !list.length ? (
        <Loading />
      ) : list.length === 0 ? (
        <div className="text-center text-muted py-5"><i className="bi bi-inbox fs-1 d-block" />Không có khóa học phù hợp</div>
      ) : (
        <div className="row g-3">
          {list.map((c) => (
            <div className="col-12 col-sm-6 col-lg-4 col-xl-3" key={c._id}>
              <CourseCard course={c} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
