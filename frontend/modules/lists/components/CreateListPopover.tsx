'use client'

import { Button } from '@/components/ui/button'
import { FormError } from '@/components/ui/form-error'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import MultipleSelector, { type Option } from '@/components/ui/multiple-select'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { useCreateListForm } from '@/hooks/useListForm'
import type { CreateListFormData } from '@/lib/schemas/list.schema'
import { useListStore } from '@/stores'
import { useState } from 'react'

interface CreateListPopoverProps {
  trigger: React.ReactNode
}

const defaultCategoryOptions: Option[] = [
  { value: 'Profissional', label: 'Profissional' },
  { value: 'Vida Pessoal', label: 'Vida Pessoal' },
  { value: 'Desenvolvimento e lazer', label: 'Desenvolvimento e lazer' },
]


const convertCategoriesToAPI = (selectedOptions: Option[]): string[] => {
  return selectedOptions.map(option => option.value)
}

export function CreateListPopover({ trigger }: CreateListPopoverProps) {
  const [open, setOpen] = useState(false)
  const [selectedCategories, setSelectedCategories] = useState<Option[]>([])
  const listStore = useListStore()
  const { form, loading, error } = useCreateListForm(() => {
    setOpen(false)
    setSelectedCategories([])
  })

  const handleSubmit = form.handleSubmit(async (data: CreateListFormData) => {
    try {
      const categories = convertCategoriesToAPI(selectedCategories)
      const formData: CreateListFormData = { ...data, categories }
      await listStore.createList(formData)
      form.reset()
      setOpen(false)
      setSelectedCategories([])
    } catch (error) {
    }
  })

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {trigger}
      </PopoverTrigger>
      <PopoverContent className="w-80" align="start">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Criar Nova Lista</h4>
            <p className="text-sm text-muted-foreground">
              Preencha os dados da nova lista
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="list-name">Nome da Lista *</Label>
            <Input
              id="list-name"
              placeholder="Nome da lista"
              {...form.register('name')}
            />
            {form.formState.errors.name && (
              <FormError message={form.formState.errors.name.message} />
            )}
          </div>

          <div className="space-y-2">
            <Label>Adicione categorias (opcional)</Label>
            <MultipleSelector
              value={selectedCategories}
              onChange={setSelectedCategories}
              defaultOptions={defaultCategoryOptions}
              placeholder="Selecione ou crie categorias..."
              creatable
              emptyIndicator={
                <p className="text-center text-sm text-muted-foreground">
                  Nenhuma categoria encontrada.
                </p>
              }
            />
          </div>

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
                setSelectedCategories([])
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
