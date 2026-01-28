'use client'

import { useState } from 'react'
import { useCreateTaskForm } from '@/hooks/useTaskForm'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { FormError } from '@/components/ui/form-error'
import { DatePickerField } from '@/components/ui/date-picker-field'

interface CreateTaskPopoverProps {
  listId: string
  trigger: React.ReactNode
}

export function CreateTaskPopover({ listId, trigger }: CreateTaskPopoverProps) {
  const [open, setOpen] = useState(false)
  const { form, onSubmit, loading, error } = useCreateTaskForm(listId, () => {
    setOpen(false)
    form.reset()
  })

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {trigger}
      </PopoverTrigger>
      <PopoverContent 
        className="w-80" 
        align="start"
        onInteractOutside={(e) => {
          // Prevenir fechamento ao clicar dentro do popover ou no form
          const target = e.target as HTMLElement
          if (target.closest('form') || target.closest('[role="dialog"]')) {
            e.preventDefault()
          }
        }}
      >
        <form 
          onSubmit={onSubmit} 
          className="space-y-4"
          onClick={(e) => e.stopPropagation()}
          onFocus={(e) => e.stopPropagation()}
        >
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Criar Nova Tarefa</h4>
            <p className="text-sm text-muted-foreground">
              Adicione uma nova tarefa à lista
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="task-desc">Descrição *</Label>
            <Input
              id="task-desc"
              placeholder="Descreva a tarefa..."
              {...form.register('desc')}
            />
            {form.formState.errors.desc && (
              <FormError message={form.formState.errors.desc.message} />
            )}
          </div>

          <DatePickerField
            value={form.watch('expireAt') || null}
            onChange={(date) => form.setValue('expireAt', date || null, { shouldValidate: true })}
            error={form.formState.errors.expireAt?.message}
            label="Data de Expiração (Opcional)"
            placeholder="Escolha uma data de expiração"
          />

          {error && (
            <FormError message={error} />
          )}

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setOpen(false)
                form.reset()
              }}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={loading}
            >
              {loading ? 'Criando...' : 'Criar'}
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  )
}
