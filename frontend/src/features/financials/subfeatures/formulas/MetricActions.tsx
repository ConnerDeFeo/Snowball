import Button from '../../../../shared/Button'
import PencilIcon from '../../../../shared/icons/PencilIcon'
import TrashIcon from '../../../../shared/icons/TrashIcon'

interface MetricActionsProps {
  onEdit: () => void
  onDelete: () => void
}

// Shown next to a metric's name while its row is hovered.
function MetricActions({ onEdit, onDelete }: MetricActionsProps) {
  return (
    <span className="flex opacity-0 group-focus-within:opacity-100 group-hover:opacity-100">
      <Button onClick={onEdit} variant="subtle" size="xs" title="Edit">
        <PencilIcon className="h-3.5 w-3.5" />
      </Button>
      <Button onClick={onDelete} variant="subtle" size="xs" title="Delete">
        <TrashIcon className="h-3.5 w-3.5" />
      </Button>
    </span>
  )
}

export default MetricActions
