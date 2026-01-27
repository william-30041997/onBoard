'use client'

import { useCreateTaskForm } from '@/hooks/useTaskForm'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { FormError } from '@/components/ui/form-error'

interface CreateTaskModalProps {
  listId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateTaskModal({ listId, open, onOpenChange }: CreateTaskModalProps) {
  const { form, onSubmit, loading, error } = useCreateTaskForm(listId, () => {
    onOpenChange(false)
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={onSubmit}>
          <DialogHeader>
            <DialogTitle>Criar Tarefa</DialogTitle>
            <DialogDescription>
              Adicione uma nova tarefa à lista
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="task-desc">Descrição</Label>
              <Input
                id="task-desc"
                placeholder="Descreva a tarefa..."
                {...form.register('desc')}
              />
              {form.formState.errors.desc && (
                <FormError message={form.formState.errors.desc.message} />
              )}
            </div>

            {error && (
              <FormError message={error} />
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Criando...' : 'Criar tarefa'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
