import { TaskFailedError } from '@runwayml/sdk'

function readStatus(task: any): string {
  return typeof task?.status === 'string' ? task.status : ''
}

function readTaskId(task: any): string {
  return typeof task?.id === 'string' ? task.id : ''
}

export function extractFirstOutputUrl(task: any): string {
  const output = Array.isArray(task?.output) ? task.output : []
  for (const item of output) {
    if (typeof item === 'string' && item.trim()) return item
    if (item && typeof item === 'object') {
      if (typeof (item as any).url === 'string' && (item as any).url.trim()) return (item as any).url
      if (typeof (item as any).uri === 'string' && (item as any).uri.trim()) return (item as any).uri
    }
  }
  return ''
}

/** Normalizes Runway task `output` for responses (`output.join` breaks on object entries). */
export function summarizeRunwayTaskOutput(task: any): { outputUrl: string; details: string } {
  const outputUrl = extractFirstOutputUrl(task)
  const output = Array.isArray(task?.output) ? task.output : []
  const lines: string[] = []
  for (const item of output) {
    if (typeof item === 'string' && item.trim()) lines.push(item.trim())
    else if (item && typeof item === 'object') {
      const u = (item as any).url ?? (item as any).uri
      if (typeof u === 'string' && u.trim()) lines.push(u.trim())
    }
  }
  const joined = lines.join('\n')
  const details = outputUrl || joined || (output.length > 0 ? JSON.stringify(output) : '')
  return { outputUrl, details }
}

export async function waitForRunwayTaskOutput(client: any, createResponse: any): Promise<string> {
  if (typeof createResponse?.waitForTaskOutput === 'function') {
    const task = await createResponse.waitForTaskOutput()
    const url = extractFirstOutputUrl(task)
    if (!url) throw new Error('Runway task completed without output URL.')
    return url
  }

  const createdTask = await createResponse
  const taskId = readTaskId(createdTask)
  if (!taskId) {
    throw new Error('Runway did not return task ID.')
  }

  for (let i = 0; i < 60; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 5000))
    const task = await client.tasks.retrieve(taskId)
    const status = readStatus(task)
    if (status === 'SUCCEEDED') {
      const url = extractFirstOutputUrl(task)
      if (!url) throw new Error('Runway task succeeded without output URL.')
      return url
    }
    if (status === 'FAILED' || status === 'CANCELLED') {
      throw new TaskFailedError(task as any)
    }
  }

  throw new Error('Runway task timed out while waiting for output.')
}

