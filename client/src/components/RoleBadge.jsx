const map = {
  admin: ['danger', 'Admin'],
  teacher: ['info', 'Giảng viên'],
  student: ['success', 'Sinh viên'],
};

export default function RoleBadge({ role }) {
  const [color, label] = map[role] || ['secondary', role];
  return <span className={`badge text-bg-${color}`}>{label}</span>;
}
