export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('vi-VN') : '—');
export const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';

// Lấy id video YouTube để nhúng iframe
export const youtubeId = (url = '') => {
  const m = url.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
  return m ? m[1] : null;
};

export const materialIcon = {
  pdf: ['file-earmark-pdf', '#fee2e2', '#dc2626', 'PDF'],
  video: ['play-btn', '#dbeafe', '#2563eb', 'Video'],
  reading: ['book', '#dcfce7', '#16a34a', 'Bài đọc'],
};
