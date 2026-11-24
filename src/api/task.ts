import { apiRequest } from './client';

export interface Task {
  id: number;
  course_id: number;
  title: string;
  description: string | null;
  due_date: string | null;
  priority: string | null;
  status: string | null;
  created_at: string;
}

export interface CreateTaskData {
  course_id: number;
  title: string;
  description?: string | null;
  due_date?: string | null;
  priority?: string | null;
  status?: string | null;
}

export interface UpdateTaskData {
  course_id?: number;
  title?: string;
  description?: string | null;
  due_date?: string | null;
  priority?: string | null;
  status?: string | null;
}

export async function getTasks(): Promise<Task[]> {
  return apiRequest<Task[]>('/tasks');
}

export async function getTask(id: number): Promise<Task> {
  return apiRequest<Task>(`/tasks/${id}`);
}

export async function createTask(
  task: CreateTaskData,
): Promise<Task> {
  return apiRequest<Task>('/tasks', {
    method: 'POST',
    body: JSON.stringify(task),
  });
}

export async function updateTask(
  id: number,
  task: UpdateTaskData,
): Promise<Task> {
  return apiRequest<Task>(`/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(task),
  });
}

export async function deleteTask(id: number): Promise<void> {
  await apiRequest<{ message: string }>(`/tasks/${id}`, {
    method: 'DELETE',
  });
}