import { useState } from 'react'
import { useAgents } from '../hooks/useUsers'
import { useAssignAgent } from '../hooks/useShipments'

export default function AssignAgentModal({ shipment, onClose }) {
  const { data: agents, isLoading } = useAgents()
  const mutation = useAssignAgent()

  // Pre-select the current agent if there is one
  const [agentId, setAgentId] = useState(shipment.agentId ?? '')

  const handleSave = () => {
    mutation.mutate(
      { id: shipment.id, agentId: Number(agentId) },
      { onSuccess: onClose }
    )
  }

  return (
    <div
      className="fixed inset-0 bg-ink/40 flex items-center justify-center px-4 z-50"
      onClick={onClose}
    >
      {/* stopPropagation: clicks inside the box must not close it */}
      <div className="card w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-xl font-bold mb-1">
          {shipment.agentId ? 'Reassign' : 'Assign'} shipment #{shipment.id}
        </h2>
        <p className="text-muted text-sm mb-5">
          To {shipment.receiverName}, {shipment.receiverCity}
        </p>

        {isLoading ? (
          <p className="text-muted">Loading agents...</p>
        ) : agents.length === 0 ? (
          <p className="text-muted">
            No agents are registered yet. Register an account with the Delivery agent role first.
          </p>
        ) : (
          <>
            <label className="label">Delivery agent</label>
            <select
              className="input"
              value={agentId}
              onChange={(e) => setAgentId(e.target.value)}
            >
              <option value="" disabled>
                Select an agent
              </option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.email})
                </option>
              ))}
            </select>
          </>
        )}

        {mutation.isError && (
          <p className="error-text">Could not assign the agent. Please try again.</p>
        )}

        <div className="flex gap-3 mt-6">
          <button
            onClick={handleSave}
            disabled={!agentId || mutation.isPending}
            className="btn-primary flex-1"
          >
            {mutation.isPending ? 'Saving...' : 'Save'}
          </button>
          <button onClick={onClose} className="btn-ghost">
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}