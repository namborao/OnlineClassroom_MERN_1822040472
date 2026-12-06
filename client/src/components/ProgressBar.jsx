export default function ProgressBar({ value, height = 8 }) {
  const color = value >= 100 ? 'bg-success' : value >= 50 ? 'bg-primary' : 'bg-warning';
  return (
    <div className="progress" style={{ height }} title={`${value}%`}>
      <div className={`progress-bar ${color}`} style={{ width: `${value}%` }} />
    </div>
  );
}
