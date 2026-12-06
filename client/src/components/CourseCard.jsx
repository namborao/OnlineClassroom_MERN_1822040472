import { Link } from 'react-router-dom';

const palette = ['#4f46e5', '#0891b2', '#7c3aed', '#db2777', '#059669', '#ea580c'];
const icons = ['code-slash', 'database', 'cpu', 'lightbulb', 'braces', 'bar-chart'];

export const courseColor = (id = '') => {
  const n = [...String(id)].reduce((s, ch) => s + ch.charCodeAt(0), 0);
  return { color: palette[n % palette.length], icon: icons[n % icons.length] };
};

export default function CourseCard({ course, footer }) {
  const { color, icon } = courseColor(course._id);
  return (
    <div className="card h-100 course-card">
      <div className="course-thumb" style={{ background: `linear-gradient(135deg, ${color}, ${color}bb)` }}>
        <i className={`bi bi-${icon}`} />
      </div>
      <div className="card-body d-flex flex-column">
        {course.category && <span className="badge text-bg-light border align-self-start mb-2">{course.category.name}</span>}
        <h6 className="card-title fw-semibold">
          <Link className="stretched-link text-decoration-none text-dark" to={`/courses/${course._id}`}>
            {course.title}
          </Link>
        </h6>
        <p className="card-text small text-muted flex-grow-1">
          {course.description?.length > 110 ? course.description.slice(0, 110) + '…' : course.description}
        </p>
        <div className="d-flex justify-content-between small text-secondary">
          <span><i className="bi bi-person-video3 me-1" />{course.teacher?.name}</span>
          <span><i className="bi bi-people me-1" />{course.studentCount ?? 0}</span>
        </div>
      </div>
      {footer && <div className="card-footer bg-white border-0 pt-0 pb-3 position-relative" style={{ zIndex: 2 }}>{footer}</div>}
    </div>
  );
}
