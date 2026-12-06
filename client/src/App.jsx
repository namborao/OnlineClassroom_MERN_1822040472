import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import AppNavbar from './components/AppNavbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import CourseDetail from './pages/CourseDetail';
import NotFound from './pages/NotFound';
import MyCourses from './pages/student/MyCourses';
import MyGrades from './pages/student/MyGrades';
import TeacherCourses from './pages/teacher/TeacherCourses';
import ManageCourse from './pages/teacher/ManageCourse';
import AdminUsers from './pages/admin/AdminUsers';
import AdminCategories from './pages/admin/AdminCategories';
import AdminCourses from './pages/admin/AdminCourses';
import { fetchMe } from './store/authSlice';

export default function App() {
  const dispatch = useDispatch();
  const token = useSelector((s) => s.auth.token);

  useEffect(() => {
    if (token) dispatch(fetchMe());
  }, [dispatch, token]);

  return (
    <>
      <AppNavbar />
      <main className="container py-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/courses/:id" element={<CourseDetail />} />

          <Route element={<ProtectedRoute roles={['student']} />}>
            <Route path="/my-courses" element={<MyCourses />} />
            <Route path="/my-grades" element={<MyGrades />} />
          </Route>

          <Route element={<ProtectedRoute roles={['teacher', 'admin']} />}>
            <Route path="/teacher/courses" element={<TeacherCourses />} />
            <Route path="/teacher/courses/:id" element={<ManageCourse />} />
          </Route>

          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/categories" element={<AdminCategories />} />
            <Route path="/admin/courses" element={<AdminCourses />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}
