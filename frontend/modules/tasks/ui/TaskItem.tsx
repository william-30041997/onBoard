'use client'

import { useState } from 'react'
import { observer } from 'mobx-react-lite'
import { motion } from 'framer-motion'
import { Trash2, Eye } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { useTaskStore } from '@/stores'
import type { TaskModelType } from '@/stores/models'

interface TaskItemProps {
  task: TaskModelType
  listId: string
}

export const TaskItem = observer(({ task, listId }: TaskItemProps) => {
  const taskStore = useTaskStore()
  const [isHovered, setIsHovered] = useState(false)

  const handleToggle = async () => {
    try {
      await taskStore.toggleTask(listId, task.id)
    } catch (error) {
      // Erro já está no taskStore.error
    }
  }

  const handleDelete = async () => {
    if (confirm('Tem certeza que deseja excluir esta tarefa?')) {
      try {
        await taskStore.deleteTask(listId, task.id)
      } catch (error) {
        // Erro já está no taskStore.error
      }
    }
  }

  const showToggle = isHovered || task.done
  const truncatedDesc = task.desc.length > 50 ? `${task.desc.substring(0, 50)}...` : task.desc

  return (
    <div
      className="group relative flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Toggle/Checkbox animado */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{
          opacity: showToggle ? 1 : 0,
          x: showToggle ? 0 : -20,
        }}
        transition={{ duration: 0.2 }}
        className="flex-shrink-0"
      >
        <Checkbox
          checked={task.done}
          onCheckedChange={handleToggle}
          onClick={(e) => e.stopPropagation()}
          aria-label={task.done ? 'Marcar tarefa como não concluída' : 'Marcar tarefa como concluída'}
        />
      </motion.div>

      {/* Descrição da task com animação */}
      <motion.span
        animate={{ x: isHovered && !task.done ? 40 : 0 }}
        transition={{ duration: 0.2 }}
        className={`flex-1 text-sm ${task.done ? 'line-through text-muted-foreground' : ''}`}
      >
        {truncatedDesc}
      </motion.span>

      {/* Ícones de ação - aparecem no hover */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isHovered ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        className="flex items-center gap-1 flex-shrink-0"
      >
        {/* Ícone de olho com Popover para descrição completa */}
        {task.desc.length > 50 && (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={(e) => e.stopPropagation()}
                aria-label="Ver descrição completa"
              >
                <Eye className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80">
              <p className="text-sm">{task.desc}</p>
            </PopoverContent>
          </Popover>
        )}

        {/* Ícone de lixeira */}
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => {
            e.stopPropagation()
            handleDelete()
          }}
          className="h-8 w-8"
          aria-label="Excluir tarefa"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </motion.div>
    </div>
  )
})

TaskItem.displayName = 'TaskItem'
