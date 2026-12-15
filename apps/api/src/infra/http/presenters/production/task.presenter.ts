import type { CreateTaskResponse, TaskProgressResponse } from '@nyxo/types/http/production'
import type { TaskSummary } from '@/domains/production/application/repositories/release-queries'
import type { Task } from '@/domains/production/enterprise/entities/task.entity'

export function toTaskProgressResponse(task: TaskSummary): TaskProgressResponse {
  return {
    task: {
      id: task.id,
      workflowStageId: task.workflowStageId,
      type: task.type,
      assignees: task.assignees,
      startPage: task.startPage,
      endPage: task.endPage,
      status: task.status,
      priority: task.priority,
    },
  }
}

export function toCreateTaskResponse(task: Task): CreateTaskResponse {
  return {
    task: {
      id: task.id.value,
      workflowStageId: task.workflowStageId.value,
      type: task.type,
      assignees: [task.assigneeId.value],
      startPage: task.pageRange?.start ?? null,
      endPage: task.pageRange?.end ?? null,
      status: task.status,
      priority: task.priority,
    },
  }
}
