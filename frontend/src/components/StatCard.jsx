export default function StatCard({ label, value }) {
  return (
    <div className="card">
      <p className="text-sm text-muted">{label}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
    </div>
  )
}