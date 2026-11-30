import { Link } from 'react-router-dom'
import { useAssignedShipments } from '../hooks/useShipments'
import StatusBadge from '../components/StatusBadge'
import Loader from '../components/Loader'

export default function AssignedShipments() {
  const { data: shipments, isLoading, isError } = useAssignedShipments()

  if (isLoading) return <Loader fullScreen={true} />
  if (isError) return <p className="error-text">Could not load your deliveries.</p>

  // Active work first, delivered shipments at the bottom
  const sorted = [...shipments].sort(
    (a, b) => Number(a.status === 'DELIVERED') - Number(b.status === 'DELIVERED')
  )

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">My deliveries</h1>

      {sorted.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-lg font-semibold mb-1">No deliveries assigned to you yet</p>
          <p className="text-muted">New assignments from the admin will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {sorted.map((s) => {
            const isDelivered = s.status === 'DELIVERED'

            return (
              <div key={s.id} className={`card ${isDelivered ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-sm text-muted">Shipment #{s.id}</p>
                    <p className="text-lg font-bold">{s.receiverName}</p>
                  </div>
                  <StatusBadge status={s.status} />
                </div>

                <div className="text-sm space-y-1 mb-4">
                  <p>
                    {s.receiverAddress}, <span className="font-semibold">{s.receiverCity}</span>
                  </p>
                  <p>
                    <a
                      href={`tel:${s.receiverPhone}`}
                      className="text-brand font-semibold hover:underline"
                    >
                      {s.receiverPhone}
                    </a>
                    <span className="text-muted"> · {s.weightKg} kg</span>
                  </p>
                </div>

                <div className="flex gap-3">
                  {!isDelivered && (
                    <Link to={`/agent/shipments/${s.id}`} className="btn-primary flex-1 text-center">
                      Update status
                    </Link>
                  )}
                  <Link
                    to={`/track/${s.id}`}
                    className={`btn-ghost text-center ${isDelivered ? 'flex-1' : ''}`}
                  >
                    Track
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}