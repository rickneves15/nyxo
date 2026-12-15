import type { TaskSummary } from '@/domains/production/application/repositories/release-queries'
import type { Task } from '@/domains/production/enterprise/entities/task.entity'
import type { NewTask, Task as TaskRow } from '@/infra/database/drizzle/schema/production'

export function toDrizzleTask(task: Task): NewTask {
  return {
    id: task.id.value,
    chapterReleaseId: task.chapterReleaseId.value,
    workflowStageId: task.workflowStageId.value,
    type: task.type,
    assignees: [task.assigneeId.value],
    startPage: task.pageRange?.start ?? null,
    endPage: task.pageRange?.end ?? null,
    status: task.status,
    priority: task.priority,
    createdBy: task.assigneeId.value,
  }
}

export function toTaskSummary(row: Pick<TaskRow, keyof TaskSummary>): TaskSummary {
  return {
    id: row.id,
    workflowStageId: row.workflowStageId,
    type: row.type,
    assignees: row.assignees,
    startPage: row.startPage,
    endPage: row.endPage,
    status: row.status,
    priority: row.priority,
  }
}
