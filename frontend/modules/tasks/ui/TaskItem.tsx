'use client'

import { useState } from 'react'
import React from 'react'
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
import { ConfirmDeleteDialog } from '@/modules/lists/components/ConfirmDeleteDialog'
import type { TaskModelType } from '@/stores/models'

interface TaskItemProps {
  task: TaskModelType
  listId: string
}

const TaskItemComponent = observer(({ task, listId }: TaskItemProps) => {
  const taskStore = useTaskStore()
  const [isHovered, setIsHovered] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const handleToggle = async () => {
    try {
      await taskStore.toggleTask(listId, task.id)
    } catch (error) {
      console.error(error)
    }
  }

  const handleDelete = () => {
    setShowDeleteDialog(true)
  }

  const handleConfirmDelete = async () => {
    try {
      await taskStore.deleteTask(listId, task.id)
    } catch (error) {
      console.error(error)
    }
  }

  const showToggle = isHovered || task.done
  const truncatedDesc = task.desc.length > 50 ? `${task.desc.substring(0, 50)}...` : task.desc

  return (
    <div
      className="group relative flex items-center gap-1 px-2 py-1 rounded-[10px] border bg-card shadow-sm transition-colors border-gray-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={(e) => e.stopPropagation()}
    >
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{
          opacity: showToggle ? 1 : 0,
          x: showToggle ? 0 : -20,
        }}
        transition={{ duration: 0.2 }}
        className="shrink-0"
      >
        <Checkbox
          checked={task.done}
          onCheckedChange={handleToggle}
          onClick={(e) => e.stopPropagation()}
          aria-label={task.done ? 'Marcar tarefa como não concluída' : 'Marcar tarefa como concluída'}
          className='rounded-full data-[state=checked]:bg-green-500'
        />
      </motion.div>

      <motion.span
        animate={{ x: isHovered && !task.done ? 10: 0 }}
        transition={{ duration: 0.2 }}
        className={`flex-1 text-sm truncate relative z-0 ${task.done ? ' text-muted-foreground' : ''}`}
        title={task.desc}
      >
        {truncatedDesc}
      </motion.span>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isHovered ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        className={`flex items-center gap-1 shrink-0 relative z-10 ${isHovered ? 'pointer-events-auto' : 'pointer-events-none'}`}
      >
        {task.desc.length > 50 && (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 relative z-10"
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

        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => {
            e.stopPropagation()
            handleDelete()
          }}
          className="h-8 w-8 relative z-10 hover:bg-transparent hover:text-destructive hover:cursor-pointer"
          aria-label="Excluir tarefa"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </motion.div>

      <ConfirmDeleteDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleConfirmDelete}
        itemName={task.desc.length > 30 ? `${task.desc.substring(0, 30)}...` : task.desc}
        itemType="tarefa"
      />
    </div>
  )
})

TaskItemComponent.displayName = 'TaskItem'

export const TaskItem = React.memo(TaskItemComponent, (prevProps, nextProps) => {
  return (
    prevProps.task.id === nextProps.task.id &&
    prevProps.task.done === nextProps.task.done &&
    prevProps.task.desc === nextProps.task.desc &&
    prevProps.task.expire_at === nextProps.task.expire_at &&
    prevProps.listId === nextProps.listId
  )
})
