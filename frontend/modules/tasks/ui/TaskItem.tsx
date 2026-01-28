'use client'

import { useState, useEffect, useRef } from 'react'
import React from 'react'
import { observer } from 'mobx-react-lite'
import { motion } from 'framer-motion'
import { Trash2, Clock, CalendarIcon } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useTaskStore } from '@/stores'
import { ConfirmDeleteDialog } from '@/modules/lists/components/ConfirmDeleteDialog'
import { useUpdateTaskForm } from '@/hooks/useTaskForm'
import type { TaskModelType } from '@/stores/models'

interface TaskItemProps {
  task: TaskModelType
  listId: string
}

const TaskItemComponent = observer(({ task, listId }: TaskItemProps) => {
  const taskStore = useTaskStore()
  const [isHovered, setIsHovered] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(task.desc)
  const inputRef = useRef<HTMLInputElement>(null)
  
  const { form, onSubmit, loading } = useUpdateTaskForm(listId, task.id, {
    desc: task.desc,
  }, () => {
    setIsEditing(false)
  })

  // Sincronizar editValue quando task.desc mudar externamente
  useEffect(() => {
    if (!isEditing) {
      setEditValue(task.desc)
    }
  }, [task.desc, isEditing])

  // Focar input quando entrar em modo de edição
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  // Função para calcular status da data de expiração
  const getExpirationStatus = (): 'expired' | 'today' | 'completed-on-time' | 'in-time' | null => {
    if (!task.expire_at) return null
    
    const expireDate = new Date(task.expire_at)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    expireDate.setHours(0, 0, 0, 0)
    
    if (task.done) {
      const completedDate = task.completed_at ? new Date(task.completed_at) : null
      if (completedDate) {
        completedDate.setHours(0, 0, 0, 0)
        if (completedDate <= expireDate) {
          return 'completed-on-time' // Concluído no prazo
        }
      }
    }
    
    if (expireDate < today) {
      return 'expired' // Expirado
    }
    
    if (expireDate.getTime() === today.getTime()) {
      return 'today' // No dia
    }
    
    return 'in-time' // No prazo
  }

  const expirationStatus = getExpirationStatus()

  // Classes de cor baseadas no status
  const getStatusClasses = () => {
    switch (expirationStatus) {
      case 'expired':
        return 'border-red-500 bg-red-100'
      case 'today':
        return 'border-orange-500 bg-orange-100'
      case 'completed-on-time':
        return 'border-green-500 bg-green-100'
      default:
        return 'border-gray-300'
    }
  }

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

  const handleDescClick = () => {
    if (!task.done) {
      setIsEditing(true)
      setEditValue(task.desc)
    }
  }

  const handleSave = async () => {
    const trimmedValue = editValue.trim()
    if (trimmedValue && trimmedValue !== task.desc) {
      form.setValue('desc', trimmedValue)
      await onSubmit()
    } else {
      setIsEditing(false)
    }
  }

  const handleCancel = () => {
    setEditValue(task.desc)
    setIsEditing(false)
  }

  const showToggle = isHovered || task.done

  return (
    <div
      className={`group relative flex items-start gap-2 px-2 py-2 rounded-[10px] border bg-card shadow-sm transition-colors `}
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
        className="shrink-0 mt-0.5"
      >
        <Checkbox
          checked={task.done}
          onCheckedChange={handleToggle}
          onClick={(e) => e.stopPropagation()}
          aria-label={task.done ? 'Marcar tarefa como não concluída' : 'Marcar tarefa como concluída'}
          className='rounded-full data-[state=checked]:bg-green-500'
        />
      </motion.div>

      <div className="flex-1 flex flex-col gap-1 min-w-0 px-0">
        {/* Descrição editável */}
        {isEditing ? (
          <Input
            ref={inputRef}
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleSave}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleSave()
              }
              if (e.key === 'Escape') {
                e.preventDefault()
                handleCancel()
              }
            }}
            className="h-auto text-sm py-1"
            onClick={(e) => e.stopPropagation()}
            disabled={loading}
          />
        ) : (
          <motion.span
            animate={{ x: isHovered && !task.done ? 10 : 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleDescClick}
            className={`text-sm relative z-0 cursor-text ${task.done ? 'text-muted-foreground' : ''}`}
            style={{ wordBreak: 'break-word' }}
          >
            {task.desc}
          </motion.span>
        )}

        {task.expire_at && (
          <div className={`flex items-center gap-1 text-xs mt-0.5 ${getStatusClasses()} p-1 px-1.5 rounded-xl w-fit`}>
            <CalendarIcon className="h-3 w-3" />
            <span>
              {format(new Date(task.expire_at), "d 'de' MMM", { locale: ptBR })}
            </span>
          </div>
        )}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isHovered ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        className={`flex items-center gap-1 shrink-0 relative z-10 ${isHovered ? 'pointer-events-auto' : 'pointer-events-none'}`}
      >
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
