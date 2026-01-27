'use client'

import { observer } from 'mobx-react-lite'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTaskStore } from '@/stores'
import { TaskItem } from './TaskItem'

interface TaskListProps {
  listId: string
  onCreateTask?: () => void
}

export const TaskList = observer(({ listId, onCreateTask }: TaskListProps) => {
  const taskStore = useTaskStore()
  const tasks = taskStore.getTasksByListId(listId)

  return (
    <div className="space-y-2">
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} listId={listId} />
      ))}
      
      <Button
        variant="ghost"
        className="w-full justify-start text-muted-foreground hover:text-foreground"
        onClick={onCreateTask}
      >
        <Plus className="h-4 w-4 mr-2" />
        Adicionar tarefa
      </Button>
    </div>
  )
})

TaskList.displayName = 'TaskList'
