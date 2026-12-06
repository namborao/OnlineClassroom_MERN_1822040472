# EduClass – Hệ thống Lớp học Trực tuyến (MERN Stack)

Tiểu luận cuối kỳ môn **Lập trình Web (MERN Stack)** – Sinh viên: **Trần Hoài Nam** – MSSV **1822040472** – Lớp **22DTH2** – GVHD: **Trần Sơn Hải** – Trường Đại học Công nghệ Đồng Nai (DNTU).

Nền tảng học tập trực tuyến cho phép **giảng viên** tạo khóa học, đăng tài liệu (PDF, video, bài đọc), giao bài tập và chấm điểm; **sinh viên** ghi danh, học, theo dõi tiến độ, nộp bài và xem điểm; **quản trị viên** quản lý người dùng (khóa/mở khóa), danh mục và toàn bộ khóa học.

## Công nghệ

| Tầng | Công nghệ |
|------|-----------|
| Frontend | React 18 (Functional Components + Hooks), Redux Toolkit, React Router 6, Axios, Bootstrap 5, Bootstrap Icons, Vite |
| Backend | Node.js, Express 4, JWT (jsonwebtoken), bcryptjs, Multer (upload file), Morgan |
| Database | MongoDB + Mongoose 8 |

## Tính năng chính

- **Xác thực & phân quyền**: đăng ký/đăng nhập bằng JWT, mật khẩu băm bcrypt; 3 vai trò `admin`, `teacher`, `student`; tài khoản bị khóa không thể đăng nhập.
- **Giảng viên**: CRUD khóa học của mình; đăng tài liệu PDF (upload), link video (nhúng YouTube), bài đọc; tạo/xóa bài tập; xem danh sách sinh viên + tiến độ; chấm điểm và nhận xét bài nộp.
- **Sinh viên**: xem & tìm kiếm lớp đang mở, lọc theo danh mục; ghi danh/hủy ghi danh; xem bài học, tải tài liệu, đánh dấu đã học (tiến độ %); nộp bài (text và/hoặc file); xem bảng điểm.
- **Admin**: quản lý người dùng (tìm kiếm, lọc, khóa/mở khóa, đổi vai trò); CRUD danh mục khóa học; xem, đóng/mở, xóa mọi khóa học.

## Cấu trúc thư mục

```
OnlineClassroom_MERN/
├── server/                 # Backend Express (RESTful API)
│   ├── src/
│   │   ├── config/db.js    # Kết nối MongoDB
│   │   ├── models/         # Mongoose schema: User, Category, Course, Material, Enrollment, Assignment, Submission
│   │   ├── controllers/    # Xử lý nghiệp vụ
│   │   ├── routes/         # Định nghĩa endpoint
│   │   ├── middleware/     # auth (JWT + phân quyền), upload (Multer), error handler
│   │   ├── utils/          # AppError, asyncHandler, kiểm tra quyền khóa học
│   │   ├── app.js          # Khởi tạo Express app
│   │   ├── server.js       # Điểm khởi chạy
│   │   └── seed.js         # Dữ liệu mẫu
│   ├── uploads/            # File upload (không đẩy lên Git)
│   └── .env.example
├── client/                 # Frontend React (Vite)
│   └── src/
│       ├── api/            # Axios instance (tự gắn JWT)
│       ├── store/          # Redux Toolkit: authSlice, courseSlice
│       ├── components/     # Navbar, ProtectedRoute, CourseCard, Modal...
│       └── pages/          # Trang chung, student/, teacher/, admin/
└── docs/                   # ERD, ảnh chụp màn hình
```

## Cài đặt & chạy cục bộ

**Yêu cầu:** Node.js ≥ 18, MongoDB ≥ 6 đang chạy tại `mongodb://127.0.0.1:27017` (hoặc MongoDB Atlas).

```bash
# 1. Clone
git clone https://github.com/namborao/OnlineClassroom_MERN_1822040472.git
cd OnlineClassroom_MERN_1822040472

# 2. Backend
cd server
npm install
cp .env.example .env        # Windows: copy .env.example .env  — rồi sửa MONGO_URI, JWT_SECRET nếu cần
npm run seed                # (tuỳ chọn) tạo dữ liệu mẫu
npm start                   # API chạy tại http://localhost:5000

# 3. Frontend (mở terminal khác)
cd client
npm install
npm start                   # Giao diện tại http://localhost:5173
```

Vite proxy `/api` và `/uploads` sang `http://localhost:5000`, nên không cần cấu hình CORS thêm khi chạy dev.

### Tài khoản mẫu (sau khi `npm run seed`, mật khẩu đều là `123456`)

| Vai trò | Email |
|---------|-------|
| Admin | admin@classroom.vn |
| Giảng viên | teacher@classroom.vn, teacher2@classroom.vn |
| Sinh viên | student@classroom.vn, student2@classroom.vn, student3@classroom.vn |
| Sinh viên bị khóa | locked@classroom.vn |

## API chính (tiền tố `/api`)

| Method | Endpoint | Quyền | Mô tả |
|--------|----------|-------|-------|
| POST | /auth/register | Public | Đăng ký (student/teacher) |
| POST | /auth/login | Public | Đăng nhập, trả JWT |
| GET | /auth/me | Đã đăng nhập | Thông tin tài khoản |
| GET | /users | Admin | Danh sách người dùng (`?search=&role=`) |
| PATCH | /users/:id/lock | Admin | Khóa / mở khóa |
| PATCH | /users/:id/role | Admin | Đổi vai trò |
| GET | /categories | Public | Danh mục |
| POST/PUT/DELETE | /categories[/:id] | Admin | Quản lý danh mục |
| GET | /courses | Public | Lớp đang mở (`?search=&category=`) |
| GET | /courses/mine | Teacher | Khóa học của tôi |
| GET | /courses/all | Admin | Toàn bộ khóa học |
| GET | /courses/:id | Public | Chi tiết khóa học |
| POST | /courses | Teacher | Tạo khóa học |
| PUT/DELETE | /courses/:id | Teacher (chủ) / Admin | Sửa / xóa khóa học |
| GET | /courses/:id/materials | Chủ khóa / SV đã ghi danh | Danh sách tài liệu |
| POST | /courses/:id/materials | Teacher (chủ) | Đăng tài liệu (multipart `file`) |
| PUT/DELETE | /materials/:id | Teacher (chủ) | Sửa / xóa tài liệu |
| POST/DELETE | /courses/:id/enroll | Student | Ghi danh / hủy ghi danh |
| GET | /courses/:id/enrollment | Student | Trạng thái ghi danh của tôi |
| POST | /courses/:id/progress | Student | Đánh dấu đã học `{ materialId }` |
| GET | /courses/:id/students | Teacher (chủ) | Sinh viên đã ghi danh + tiến độ |
| GET | /enrollments/my | Student | Khóa học của tôi + % tiến độ |
| GET | /courses/:id/assignments | Chủ khóa / SV đã ghi danh | Danh sách bài tập |
| POST | /courses/:id/assignments | Teacher (chủ) | Tạo bài tập |
| PUT/DELETE | /assignments/:id | Teacher (chủ) | Sửa / xóa bài tập |
| POST | /assignments/:id/submissions | Student | Nộp bài (text + `file`) |
| GET | /assignments/:id/submissions | Teacher (chủ) | Xem bài nộp |
| PATCH | /submissions/:id/grade | Teacher (chủ) | Chấm điểm `{ score, feedback }` |
| GET | /submissions/my | Student | Bảng điểm của tôi |

Mọi lỗi trả về dạng `{ "success": false, "message": "..." }` với mã HTTP phù hợp (400, 401, 403, 404, 409, 500).

## Ghi chú

- Không đẩy `node_modules/` và `.env` lên GitHub (đã khai báo trong `.gitignore`).
- File upload lưu ở `server/uploads/`, giới hạn 20MB, chỉ nhận PDF, Word, PowerPoint, ZIP, RAR, TXT, ảnh.
