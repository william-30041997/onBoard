'use client'

import { useState, useEffect, useRef, useMemo } from 'react'
import React from 'react'
import { observer } from 'mobx-react-lite'
import { motion } from 'framer-motion'
import { Trash2, Plus } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useListStore, useTaskStore } from '@/stores'
import { ConfirmDeleteDialog } from '../components/ConfirmDeleteDialog'
import { TaskItem } from '@/modules/tasks/ui/TaskItem'
import { CreateTaskPopover } from '@/modules/tasks/components/CreateTaskPopover'
import type { ListModelType } from '@/stores/models'

interface ListCardProps {
  list: ListModelType
  isNew?: boolean
}

const ListCardComponent = observer(({ list, isNew = false }: ListCardProps) => {
  const listStore = useListStore()
  const taskStore = useTaskStore()
  const [isHovered, setIsHovered] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(list.name)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  
  const tasks = taskStore.getTasksByListId(list.id)

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  useEffect(() => {
    if (!isEditing) {
      setEditValue(list.name)
    }
  }, [list.name, isEditing])

  const handleToggle = async () => {
    try {
      await listStore.updateList(list.id, { done: !list.done })
    } catch (error) {
      console.error(error)
    }
  }

  const handleDelete = () => {
    setShowDeleteDialog(true)
  }

  const handleConfirmDelete = async () => {
    try {
      await listStore.deleteList(list.id)
    } catch (error) {
      console.error(error)
    }
  }

  const handleTitleClick = () => {
    if (!list.done) {
      setIsEditing(true)
      setEditValue(list.name)
    }
  }

  const handleSave = async () => {
    const trimmedValue = editValue.trim()
    if (trimmedValue && trimmedValue !== list.name) {
      try {
        await listStore.updateList(list.id, { name: trimmedValue })
      } catch (error) {
        console.error(error)
      }
    }
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditValue(list.name)
    setIsEditing(false)
  }

  const showToggle = isHovered || list.done
  
  // Carregar tasks apenas quando necessário (lazy loading)
  // Não fazer fetch automático para evitar loops infinitos
  // As tasks serão carregadas quando:
  // 1. O usuário criar uma task (via CreateTaskPopover)
  // 2. O usuário interagir com o card (se necessário)
  // 3. Quando a lista for selecionada (via page.tsx)

  return (
    <>
      <motion.div
        initial={isNew ? { opacity: 0, y: -20 } : false}
        animate={isNew ? { opacity: 1, y: 0 } : {}}
        transition={isNew ? { duration: 0.3 } : {}}
        className="group relative flex flex-col gap-3 rounded-[8px] border border-gray-300 bg-[#f1f2f4] transition-colors w-[300px] min-w-[300px] max-w-[300px] min-h-[100px] max-h-[600px] overflow-hidden"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="flex items-center justify-between w-full shrink-0  p-4">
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
              checked={list.done}
              onCheckedChange={handleToggle}
              onClick={(e) => e.stopPropagation()}
              className="rounded-full data-[state=checked]:bg-green-500"
              aria-label={list.done ? 'Marcar lista como não concluída' : 'Marcar lista como concluída'}
            />
          </motion.div>

          <div className="flex-1 mx-2 min-w-0">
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
                className="h-auto text-lg font-medium w-full" 
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <motion.span
                animate={{ x: isHovered && !list.done ? 10 : 0 }}
                transition={{ duration: 0.2 }}
                onClick={handleTitleClick}
                className={`text-lg font-medium cursor-text relative z-0 ${list.done ? 'text-muted-foreground line-through' : ''}`}
                style={{ wordBreak: 'break-word' }}
              >
                {list.name}
              </motion.span>
            )}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.2 }}
            className="shrink-0"
          >
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation()
                handleDelete()
              }}
              className="h-8 w-8 hover:bg-transparent hover:text-destructive/90 hover:cursor-pointer"
              aria-label="Excluir lista"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </motion.div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 min-h-0 px-2 mb-1" >
          {tasks.map((task) => (
            <TaskItem key={task.id} task={task} listId={list.id} />
          ))}
        </div>

        <div className="shrink-0">
          <CreateTaskPopover
            listId={list.id}
            trigger={
              <Button
                variant="ghost"
                className="w-full justify-start text-sm hover:cursor-pointer hover:bg-transparent pb-3 hover:text-secondary"
                onClick={(e) => e.stopPropagation()}
              >
                <Plus className="h-4 w-4 mr-2" />
                Adicionar tarefa
              </Button>
            }
          />
        </div>
      </motion.div>

      <ConfirmDeleteDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleConfirmDelete}
        itemName={list.name}
        itemType="lista"
      />
    </>
  )
})

ListCardComponent.displayName = 'ListCard'

export const ListCard = ListCardComponent
