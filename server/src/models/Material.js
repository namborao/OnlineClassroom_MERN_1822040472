const mongoose = require('mongoose');

// Tài liệu bài học: file PDF, link video hoặc bài đọc (văn bản)
const materialSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    title: { type: String, required: [true, 'Tiêu đề tài liệu là bắt buộc'], trim: true },
    type: { type: String, enum: ['pdf', 'video', 'reading'], required: true },
    fileUrl: { type: String, default: '' },  // type = pdf
    videoUrl: { type: String, default: '' }, // type = video
    content: { type: String, default: '' },  // type = reading
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Material', materialSchema);
