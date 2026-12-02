import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAllShipments } from '../hooks/useShipments'
import { STATUS_LIST, IN_TRANSIT_STATUSES } from '../constants/shipmentStatus'
import StatusBadge from '../components/StatusBadge'
import StatCard from '../components/StatCard'
import AssignAgentModal from '../components/AssignAgentModal'
import Loader from '../components/Loader'

export default function AdminShipments() {
  const { data: shipments, isLoading, isError } = useAllShipments()

  const [statusFilter, setStatusFilter] = useState('ALL')
  const [unassignedOnly, setUnassignedOnly] = useState(false)
  const [selected, setSelected] = useState(null) // shipment being assigned

  if (isLoading) return <Loader fullScreen={true} />
  if (isError) return <p className="error-text">Could not load shipments.</p>

  const stats = [
    { label: 'Total shipments', value: shipments.length },
    { label: 'Unassigned', value: shipments.filter((s) => !s.agentId).length },
    {
      label: 'In transit',
      value: shipments.filter((s) => IN_TRANSIT_STATUSES.includes(s.status)).length,
    },
    { label: 'Delivered', value: shipments.filter((s) => s.status === 'DELIVERED').length },
  ]

  // Filtering happens in the browser: no extra endpoint needed
  const visible = shipments.filter(
    (s) =>
      (statusFilter === 'ALL' || s.status === statusFilter) &&
      (!unassignedOnly || !s.agentId)
  )

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">All shipments</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((s) => (
          <StatCard key={s.label} label={s.label} value={s.value} />
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4 mb-4">
        <select
          className="input w-auto"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All statuses</option>
          {STATUS_LIST.map((s) => (
            <option key={s} value={s}>
              {s.replaceAll('_', ' ')}
            </option>
          ))}
        </select>

        <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={unassignedOnly}
            onChange={(e) => setUnassignedOnly(e.target.checked)}
            className="w-4 h-4 accent-brand"
          />
          Unassigned only
        </label>
      </div>

      {visible.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-lg font-semibold mb-1">No shipments found</p>
          <p className="text-muted">
            {shipments.length === 0
              ? 'Shipments created by businesses will appear here.'
              : 'Try changing the filters.'}
          </p>
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-muted border-b border-line">
                <th className="pb-3 font-semibold">ID</th>
                <th className="pb-3 font-semibold">Receiver</th>
                <th className="pb-3 font-semibold">Route</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">Agent</th>
                <th className="pb-3 font-semibold">Created</th>
                <th className="pb-3"></th>
              </tr>
            </thead>
            <tbody>
              {visible.map((s) => (
                <tr key={s.id} className="border-b border-line last:border-0">
                  <td className="py-3 text-muted">#{s.id}</td>
                  <td className="py-3 font-semibold">{s.receiverName}</td>
                  <td className="py-3 text-muted whitespace-nowrap">
                    {s.senderCity} → {s.receiverCity}
                  </td>
                  <td className="py-3">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="py-3">
                    {s.agentName ? (
                      <span className="font-semibold">{s.agentName}</span>
                    ) : (
                      <span className="text-muted">Unassigned</span>
                    )}
                  </td>
                  <td className="py-3 text-muted">
                    {new Date(s.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <button
                      onClick={() => setSelected(s)}
                      className="text-brand font-semibold hover:underline mr-4 cursor-pointer"
                    >
                      {s.agentId ? 'Reassign' : 'Assign'}
                    </button>
                    <Link to={`/track/${s.id}`} className="text-brand font-semibold hover:underline">
                      Track
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* key={selected.id} makes the modal start fresh for each shipment */}
      {selected && (
        <AssignAgentModal
          key={selected.id}
          shipment={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}