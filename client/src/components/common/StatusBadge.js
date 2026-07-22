const StatusBadge = ({ status }) => {
  const styles = {
    open:        'bg-green-100 text-green-700',
    assigned:    'bg-blue-100 text-blue-700',
    in_progress: 'bg-yellow-100 text-yellow-700',
    completed:   'bg-gray-100 text-gray-700',
    cancelled:   'bg-red-100 text-red-700',
    pending:     'bg-yellow-100 text-yellow-700',
    accepted:    'bg-green-100 text-green-700',
    rejected:    'bg-red-100 text-red-700',
    withdrawn:   'bg-gray-100 text-gray-700'
  }

  const labels = {
    open:        'Open',
    assigned:    'Assigned',
    in_progress: 'In Progress',
    completed:   'Completed',
    cancelled:   'Cancelled',
    pending:     'Pending',
    accepted:    'Accepted',
    rejected:    'Rejected',
    withdrawn:   'Withdrawn'
  }

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-700'}`}>
      {labels[status] || status}
    </span>
  )
}

export default StatusBadge