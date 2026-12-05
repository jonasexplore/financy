import { SquarePen, Trash } from 'lucide-react'
import { Button } from './button'

export function RowActions({ onEdit, onDelete, label }: { onEdit: () => void; onDelete: () => void; label: string }) {
  return (
    <div className="flex items-center justify-end gap-2">
      <Button variant="outline" size="icon" aria-label={`Excluir ${label}`} onClick={onDelete}>
        <Trash className="text-danger" />
      </Button>
      <Button variant="outline" size="icon" aria-label={`Editar ${label}`} onClick={onEdit}>
        <SquarePen />
      </Button>
    </div>
  )
}
