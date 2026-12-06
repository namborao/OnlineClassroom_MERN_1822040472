// Tạo dữ liệu mẫu: npm run seed
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const User = require('./models/User');
const Category = require('./models/Category');
const Course = require('./models/Course');
const Material = require('./models/Material');
const Enrollment = require('./models/Enrollment');
const Assignment = require('./models/Assignment');
const Submission = require('./models/Submission');

const days = (n) => new Date(Date.now() + n * 86400000);

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User, Category, Course, Material, Enrollment, Assignment, Submission].map((m) => m.deleteMany({})));

  // File PDF mẫu để demo tải tài liệu
  const up = path.join(__dirname, '..', 'uploads');
  fs.mkdirSync(up, { recursive: true });
  const pdf = '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 144]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj 4 0 obj<</Length 44>>stream\nBT /F1 18 Tf 30 70 Td (Sample Lecture) Tj ET\nendstream endobj 5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF';
  fs.writeFileSync(path.join(up, 'sample-lecture.pdf'), pdf);

  const pw = '123456';
  const admin = await User.create({ name: 'Quản trị viên', email: 'admin@classroom.vn', password: pw, role: 'admin' });
  const t1 = await User.create({ name: 'ThS. Nguyễn Văn An', email: 'teacher@classroom.vn', password: pw, role: 'teacher' });
  const t2 = await User.create({ name: 'TS. Lê Thị Bình', email: 'teacher2@classroom.vn', password: pw, role: 'teacher' });
  const s1 = await User.create({ name: 'Trần Hoài Nam', email: 'student@classroom.vn', password: pw, role: 'student' });
  const s2 = await User.create({ name: 'Phạm Minh Khoa', email: 'student2@classroom.vn', password: pw, role: 'student' });
  const s3 = await User.create({ name: 'Võ Thu Hà', email: 'student3@classroom.vn', password: pw, role: 'student' });
  await User.create({ name: 'Đỗ Quốc Huy', email: 'locked@classroom.vn', password: pw, role: 'student', isLocked: true });

  const [web, db, ai, soft] = await Category.create([
    { name: 'Lập trình Web', description: 'HTML, CSS, JavaScript, React, Node.js' },
    { name: 'Cơ sở dữ liệu', description: 'SQL, NoSQL, MongoDB' },
    { name: 'Trí tuệ nhân tạo', description: 'Machine Learning, Deep Learning' },
    { name: 'Kỹ năng mềm', description: 'Giao tiếp, quản lý thời gian' },
  ]);

  const c1 = await Course.create({ title: 'Lập trình Web với MERN Stack', description: 'Xây dựng ứng dụng web full-stack với MongoDB, Express, React và Node.js. Từ REST API, xác thực JWT đến triển khai.', category: web, teacher: t1 });
  const c2 = await Course.create({ title: 'MongoDB cho người mới bắt đầu', description: 'Mô hình document, CRUD, index, aggregation pipeline và thiết kế schema với Mongoose.', category: db, teacher: t1 });
  const c3 = await Course.create({ title: 'ReactJS nâng cao: Hooks & Redux Toolkit', description: 'useState, useEffect, custom hooks, quản lý state tập trung bằng Redux Toolkit.', category: web, teacher: t2 });
  const c4 = await Course.create({ title: 'Nhập môn Machine Learning', description: 'Hồi quy, phân loại, đánh giá mô hình với Python và scikit-learn.', category: ai, teacher: t2 });
  await Course.create({ title: 'Kỹ năng thuyết trình', description: 'Chuẩn bị slide và trình bày tự tin trước đám đông.', category: soft, teacher: t2, status: 'closed' });

  const m = await Material.create([
    { course: c1, title: 'Bài 1: Tổng quan MERN Stack (slide PDF)', type: 'pdf', fileUrl: '/uploads/sample-lecture.pdf', order: 1 },
    { course: c1, title: 'Bài 2: Video – Node.js & Express cơ bản', type: 'video', videoUrl: 'https://www.youtube.com/watch?v=Oe421EPjeBE', order: 2 },
    { course: c1, title: 'Bài 3: Bài đọc – RESTful API là gì?', type: 'reading', order: 3, content: 'REST (Representational State Transfer) là phong cách kiến trúc cho API web.\n\n• Mỗi tài nguyên có một URL riêng, ví dụ /api/courses.\n• Dùng đúng phương thức HTTP: GET để đọc, POST để tạo, PUT/PATCH để sửa, DELETE để xóa.\n• Phản hồi bằng JSON kèm mã trạng thái (200, 201, 400, 401, 403, 404...).\n• Không lưu trạng thái phiên trên server – mỗi request tự mang token xác thực.' },
    { course: c1, title: 'Bài 4: Xác thực với JWT (slide PDF)', type: 'pdf', fileUrl: '/uploads/sample-lecture.pdf', order: 4 },
    { course: c2, title: 'Bài 1: Document & Collection', type: 'reading', order: 1, content: 'MongoDB lưu dữ liệu dạng document (BSON) trong các collection, không cần schema cố định.' },
    { course: c2, title: 'Bài 2: Video – CRUD trong MongoDB', type: 'video', videoUrl: 'https://www.youtube.com/watch?v=ofme2o29ngU', order: 2 },
    { course: c3, title: 'Bài 1: Redux Toolkit createSlice', type: 'reading', order: 1, content: 'createSlice gom state ban đầu, reducers và action creators vào một chỗ.' },
  ]);

  const a1 = await Assignment.create({ course: c1, title: 'Bài tập 1: Thiết kế REST API quản lý sách', description: 'Viết API CRUD cho collection books bằng Express + Mongoose. Nộp file .zip mã nguồn hoặc link GitHub.', dueDate: days(7), maxScore: 10 });
  const a2 = await Assignment.create({ course: c1, title: 'Bài tập 2: Đăng nhập JWT', description: 'Thêm đăng ký/đăng nhập, bảo vệ route bằng middleware xác thực.', dueDate: days(14), maxScore: 10 });
  await Assignment.create({ course: c2, title: 'Bài tập: Viết aggregation thống kê', description: 'Thống kê số đơn hàng theo tháng bằng $group.', dueDate: days(10), maxScore: 10 });

  await Enrollment.create([
    { student: s1, course: c1, completedMaterials: [m[0]._id, m[1]._id] },
    { student: s1, course: c3 },
    { student: s2, course: c1, completedMaterials: [m[0]._id, m[1]._id, m[2]._id, m[3]._id] },
    { student: s3, course: c1, completedMaterials: [m[0]._id] },
    { student: s2, course: c2 },
    { student: s3, course: c4 },
  ]);

  await Submission.create([
    { assignment: a1, student: s2, text: 'Link GitHub: https://github.com/minhkhoa/books-api', score: 9, feedback: 'API đầy đủ, xử lý lỗi tốt.', gradedAt: new Date() },
    { assignment: a1, student: s3, text: 'Em nộp bài qua file đính kèm.', fileUrl: '/uploads/sample-lecture.pdf', fileName: 'BaiTap1_VoThuHa.pdf' },
  ]);

  console.log('Seed xong. Tài khoản (mật khẩu 123456): admin@classroom.vn, teacher@classroom.vn, student@classroom.vn');
  console.log(`Admin id: ${admin._id}`);
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
