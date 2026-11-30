import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useShipment, useUpdateStatus } from '../hooks/useShipments'
import { STATUS_LIST } from '../constants/shipmentStatus'
import StatusBadge from '../components/StatusBadge'
import Loader from '../components/Loader'

// Which statuses can the agent move to from the current one?
function getNextOptions(current) {
  if (current === 'DELIVERED') return []
  if (current === 'FAILED') return ['OUT_FOR_DELIVERY', 'DELIVERED'] // retry
  return STATUS_LIST.slice(STATUS_LIST.indexOf(current) + 1) // later steps + FAILED
}

function UpdateForm({ shipment, options }) {
  const navigate = useNavigate()
  const mutation = useUpdateStatus()

  const { register, handleSubmit } = useForm({
    defaultValues: { status: options[0], note: '', location: '' },
  })

  const onSubmit = (formData) => {
    mutation.mutate(
      { id: shipment.id, ...formData },
      { onSuccess: () => navigate('/agent') }
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4">
      <div>
        <label className="label">New status</label>
        <select className="input" {...register('status')}>
          {options.map((status) => (
            <option key={status} value={status}>
              {status.replaceAll('_', ' ')}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="label">Location</label>
        <input className="input" placeholder="e.g. Rabat sorting center" {...register('location')} />
      </div>

      <div>
        <label className="label">Note</label>
        <textarea
          rows={3}
          className="input"
          placeholder="Optional details for the customer"
          {...register('note')}
        />
      </div>

      {mutation.isError && (
        <p className="error-text">Could not update the status. Please try again.</p>
      )}

      <div className="flex gap-3">
        <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1">
          {mutation.isPending ? 'Saving...' : 'Save update'}
        </button>
        <button type="button" onClick={() => navigate('/agent')} className="btn-ghost">
          Cancel
        </button>
      </div>
    </form>
  )
}

export default function UpdateStatus() {
  const { id } = useParams()
  const { data: shipment, isLoading, isError } = useShipment(id)

  if (isLoading) return <Loader fullScreen={true} />
  if (isError) return <p className="error-text">Shipment not found.</p>

  const options = getNextOptions(shipment.status)

  return (
    <div className="max-w-xl mx-auto">
      <Link to="/agent" className="text-sm font-semibold text-brand hover:underline">
        ← Back to my deliveries
      </Link>

      <div className="flex items-center justify-between mt-4 mb-6">
        <h1 className="text-2xl font-bold">Shipment #{shipment.id}</h1>
        <StatusBadge status={shipment.status} />
      </div>

      {options.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-lg font-semibold">This shipment is already delivered</p>
          <p className="text-muted">There is nothing left to update.</p>
        </div>
      ) : (
        <UpdateForm shipment={shipment} options={options} />
      )}
    </div>
  )
}